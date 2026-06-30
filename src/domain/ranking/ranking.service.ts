import { Score } from '../models/score';

export interface ParticipantScore {
  userId: string;
  score: Score;
}

export type RankOutcome = 'win' | 'loss' | 'tie';

/** Result for a single participant after ranking. */
export interface RankedParticipant {
  userId: string;
  score: Score;
  /** 1-based rank.  Tied participants share the same rank. */
  rank: number;
  /** Convenience field — only meaningful for 1v1 matches. */
  outcome: RankOutcome;
}

/**
 * Rank all participants in a completed match.
 *
 * Rules:
 * - Rank by numCorrect descending.
 * - Tied scores share the same rank (dense ranking — no gaps).
 * - outcome reflects the participant's position: 'win' (rank 1), 'tie'
 *   (rank 1 but shared with at least one other), or 'loss' (rank > 1).
 *
 * Works for both 1v1 (2 players) and 1v4 (4 players).
 * Input order does not affect the result.
 */
export function rankParticipants(
  participants: ParticipantScore[],
): RankedParticipant[] {
  if (participants.length === 0) return [];

  // Sort descending by numCorrect
  const sorted = [...participants].sort(
    (a, b) => b.score.numCorrect - a.score.numCorrect,
  );

  // Dense rank: track the previous numCorrect and the rank to assign
  let currentRank = 1;
  let previousScore = sorted[0].score.numCorrect;

  const ranked: RankedParticipant[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];

    if (i > 0 && p.score.numCorrect < previousScore) {
      // Score changed — advance rank by 1 (dense, not skip)
      currentRank += 1;
      previousScore = p.score.numCorrect;
    }

    ranked.push({ userId: p.userId, score: p.score, rank: currentRank, outcome: 'win' });
  }

  // Compute outcome now that all ranks are assigned
  const topRankCount = ranked.filter((r) => r.rank === 1).length;
  const hasMultipleAtTop = topRankCount > 1;

  return ranked.map((r) => ({
    ...r,
    outcome: r.rank === 1
      ? (hasMultipleAtTop ? 'tie' : 'win')
      : 'loss',
  }));
}

/** Convenience wrapper for 1v1: returns [winner, loser] or [tied, tied]. */
export function rankDuel(
  a: ParticipantScore,
  b: ParticipantScore,
): [RankedParticipant, RankedParticipant] {
  const result = rankParticipants([a, b]);
  // result is sorted by rank; both entries always exist for a duel
  const byUser = (userId: string) => result.find((r) => r.userId === userId)!;
  return [byUser(a.userId), byUser(b.userId)];
}
