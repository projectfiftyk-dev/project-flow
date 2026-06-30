import { supabase } from './supabaseClient';
import {
  Match,
  MatchMode,
  MatchParticipant,
  MatchState,
} from '../domain/matchmaking/types';

// ── Row shapes returned by Supabase (snake_case) ──────────────────────────

interface MatchRow {
  id: string;
  mode: string;
  status: string;
  quiz_id: string;
  capacity: number;
  created_at: string;
}

interface ParticipantRow {
  id: string;
  match_id: string;
  user_id: string;
  score: number | null;
  submitted_at: string | null;
  joined_at: string;
}

// ── Mappers ───────────────────────────────────────────────────────────────

function toMatch(row: MatchRow): Match {
  return {
    id: row.id,
    mode: row.mode as Match['mode'],
    status: row.status as Match['status'],
    quizId: row.quiz_id,
    capacity: row.capacity,
    createdAt: row.created_at,
  };
}

function toParticipant(row: ParticipantRow): MatchParticipant {
  return {
    id: row.id,
    matchId: row.match_id,
    userId: row.user_id,
    score: row.score,
    submittedAt: row.submitted_at,
    joinedAt: row.joined_at,
  };
}

// ── Queue ─────────────────────────────────────────────────────────────────

/**
 * Find an open match for this mode, or create one if none exists.
 * Uses a select-then-insert pattern; the unique constraint on
 * (match_id, user_id) and the status check guard against races.
 * Returns the match the user joined and their participant row.
 */
export async function joinQueue(
  userId: string,
  mode: MatchMode,
  quizId: string,
): Promise<{ match: Match; participant: MatchParticipant }> {
  const capacity = mode === '1v1' ? 2 : 4;

  // 1. Find a waiting match with space
  const { data: openMatches, error: findError } = await supabase
    .from('matches')
    .select('*')
    .eq('mode', mode)
    .eq('status', 'waiting')
    .order('created_at', { ascending: true })
    .limit(1);

  if (findError) throw new Error(`joinQueue: find failed — ${findError.message}`);

  let matchRow: MatchRow;

  if (openMatches && openMatches.length > 0) {
    matchRow = openMatches[0] as MatchRow;
  } else {
    // 2. No open match — create one
    const { data: created, error: createError } = await supabase
      .from('matches')
      .insert({ mode, status: 'waiting', quiz_id: quizId, capacity })
      .select()
      .single();

    if (createError || !created) {
      throw new Error(`joinQueue: create failed — ${createError?.message}`);
    }
    matchRow = created as MatchRow;
  }

  // 3. Insert participant slot
  const { data: participantData, error: joinError } = await supabase
    .from('match_participants')
    .insert({ match_id: matchRow.id, user_id: userId })
    .select()
    .single();

  if (joinError || !participantData) {
    throw new Error(`joinQueue: join failed — ${joinError?.message}`);
  }

  // 4. Atomically flip match to in_progress if now full
  const { error: startError } = await supabase.rpc('maybe_start_match', {
    p_match_id: matchRow.id,
  });
  if (startError) throw new Error(`joinQueue: start failed — ${startError.message}`);

  // Re-fetch match to get latest status after the flip
  const { data: refreshed, error: refreshError } = await supabase
    .from('matches')
    .select('*')
    .eq('id', matchRow.id)
    .single();

  if (refreshError || !refreshed) {
    throw new Error(`joinQueue: refresh failed — ${refreshError?.message}`);
  }

  return {
    match: toMatch(refreshed as MatchRow),
    participant: toParticipant(participantData as ParticipantRow),
  };
}

/**
 * Remove a user from a waiting match (back-button / timeout).
 * Only works while the match is still in 'waiting' status — once
 * in_progress a player cannot forfeit via this path.
 */
export async function leaveQueue(matchId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('match_participants')
    .delete()
    .eq('match_id', matchId)
    .eq('user_id', userId);

  if (error) throw new Error(`leaveQueue failed — ${error.message}`);
}

// ── Subscriptions ─────────────────────────────────────────────────────────

/**
 * Subscribe to status changes on a single match row.
 * Fires immediately with the current state if you call fetchMatchState
 * first and pass it separately — here it only fires on changes.
 * Returns an unsubscribe function.
 */
export function subscribeToMatch(
  matchId: string,
  onUpdate: (match: Match) => void,
): () => void {
  const channel = supabase
    .channel(`match:${matchId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'matches',
        filter: `id=eq.${matchId}`,
      },
      (payload) => {
        onUpdate(toMatch(payload.new as MatchRow));
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribe to participant score submissions for a match.
 * Fires once per INSERT or UPDATE on match_participants — covers
 * both new players joining and existing players submitting scores.
 * Returns an unsubscribe function.
 */
export function subscribeToScores(
  matchId: string,
  onScore: (participant: MatchParticipant) => void,
): () => void {
  const channel = supabase
    .channel(`scores:${matchId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'match_participants',
        filter: `match_id=eq.${matchId}`,
      },
      (payload) => {
        onScore(toParticipant(payload.new as ParticipantRow));
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ── Gameplay ──────────────────────────────────────────────────────────────

/**
 * Submit the local score when the user finishes the quiz.
 * Idempotent: a second call from the same user just overwrites.
 */
export async function submitScore(
  matchId: string,
  userId: string,
  score: number,
): Promise<void> {
  const { error: updateError } = await supabase
    .from('match_participants')
    .update({ score, submitted_at: new Date().toISOString() })
    .eq('match_id', matchId)
    .eq('user_id', userId);

  if (updateError) throw new Error(`submitScore failed — ${updateError.message}`);

  // Flip match to complete if all participants have scored
  const { error: completeError } = await supabase.rpc('maybe_complete_match', {
    p_match_id: matchId,
  });
  if (completeError) throw new Error(`submitScore: complete failed — ${completeError.message}`);
}

/**
 * Fetch the full current state of a match and all its participants.
 * Use on mount or reconnect to hydrate from cold state before
 * starting subscriptions.
 */
export async function fetchMatchState(matchId: string): Promise<MatchState> {
  const [matchResult, participantsResult] = await Promise.all([
    supabase.from('matches').select('*').eq('id', matchId).single(),
    supabase
      .from('match_participants')
      .select('*')
      .eq('match_id', matchId)
      .order('joined_at', { ascending: true }),
  ]);

  if (matchResult.error || !matchResult.data) {
    throw new Error(`fetchMatchState: match not found — ${matchResult.error?.message}`);
  }
  if (participantsResult.error) {
    throw new Error(`fetchMatchState: participants failed — ${participantsResult.error.message}`);
  }

  return {
    match: toMatch(matchResult.data as MatchRow),
    participants: (participantsResult.data as ParticipantRow[]).map(toParticipant),
  };
}
