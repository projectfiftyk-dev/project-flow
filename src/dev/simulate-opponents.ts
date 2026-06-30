// DEV-ONLY — simulates additional players joining and completing a match.
//
// Calls the exact same service-layer functions a real second client would
// call: joinQueue and submitScore.  There is no special-casing — the intent
// is to exercise the real code path faster, not to test a fake one.
//
// __DEV__ is false in production Expo builds.  Metro's dead-code elimination
// removes this module from the production bundle entirely.

import { joinQueue, submitScore } from '@/services/matchService';
import { DEMO_USERS } from '@/data/seed/demo-users';
import { quizzes } from '@/data/seed';
import type { MatchMode } from '@/domain/matchmaking/types';

export interface SimulateOpponentsOpts {
  /** The real player already in the match — excluded from the bot pool. */
  currentUserId: string;
  mode: MatchMode;
  quizId: string;
  /** Exactly how many more players the match needs to become full. */
  slotsToFill: number;
  /**
   * Callbacks so the caller can show progress in the UI without coupling
   * the utility to any specific UI framework.
   */
  onBotJoined?: (username: string) => void;
  onBotScored?: (username: string, score: number) => void;
  /** Min ms a bot "spends" on the quiz before submitting. Default 600. */
  minPlayMs?: number;
  /** Max ms a bot "spends" on the quiz before submitting. Default 2400. */
  maxPlayMs?: number;
}

export interface BotResult {
  userId: string;
  username: string;
  numCorrect: number;
}

export async function simulateOpponents(
  opts: SimulateOpponentsOpts,
): Promise<BotResult[]> {
  if (!__DEV__) return [];

  const {
    currentUserId,
    mode,
    quizId,
    slotsToFill,
    onBotJoined,
    onBotScored,
    minPlayMs = 600,
    maxPlayMs = 2400,
  } = opts;

  const quiz = quizzes.find((q) => q.id === quizId);
  const totalQuestions = quiz?.questions.length ?? 0;

  // Select bots from demo users, excluding the real player.
  const bots = DEMO_USERS.filter((u) => u.id !== currentUserId).slice(0, slotsToFill);

  if (bots.length < slotsToFill) {
    throw new Error(
      `simulateOpponents: need ${slotsToFill} bots but only ${bots.length} demo users ` +
        `available after excluding current user. Add more rows to DEMO_USERS and ` +
        `002_seed_demo_users.sql.`,
    );
  }

  // ── Phase 1: Join queue ───────────────────────────────────────────────────
  // Sequential, not parallel.  joinQueue does a select-then-insert, so two
  // concurrent calls can both find the same waiting match and race on the
  // unique (match_id, user_id) insert.  Sequential eliminates that window.
  const joinedBots: Array<{ userId: string; username: string; matchId: string }> = [];

  for (const bot of bots) {
    // This is the exact call a real second client would make.
    const { match } = await joinQueue(bot.id, mode, quizId);
    joinedBots.push({ userId: bot.id, username: bot.username, matchId: match.id });
    onBotJoined?.(bot.username);
  }

  // ── Phase 2: Submit scores ────────────────────────────────────────────────
  // Parallel with random delays — each bot "plays" the quiz independently.
  // This drives the realtime score-arrival path so the real client's results
  // screen can observe scores appearing one by one.
  const results = await Promise.all(
    joinedBots.map(({ userId, username, matchId }) =>
      new Promise<BotResult>((resolve, reject) => {
        const delay = minPlayMs + Math.random() * (maxPlayMs - minPlayMs);
        const numCorrect = Math.floor(Math.random() * (totalQuestions + 1));

        setTimeout(async () => {
          try {
            // This is the exact call a real second client would make.
            await submitScore(matchId, userId, numCorrect);
            onBotScored?.(username, numCorrect);
            resolve({ userId, username, numCorrect });
          } catch (err) {
            reject(err);
          }
        }, delay);
      }),
    ),
  );

  return results;
}
