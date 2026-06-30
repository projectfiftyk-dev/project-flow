import { Quiz } from '../models/quiz';
import { MatchMode } from './types';

export interface QueuedPlayer {
  userId: string;
}

export interface FormedMatch {
  players: QueuedPlayer[];
  quizId: string;
}

/** True when the queue has enough players to start a match of this mode. */
export function canFormMatch(queue: QueuedPlayer[], mode: MatchMode): boolean {
  return queue.length >= capacityFor(mode);
}

/**
 * Slice the first N players from the queue and assign a quiz.
 * Throws if the queue is too small — always call canFormMatch first.
 *
 * Quiz selection is deterministic: given the same pool of quiz ids and the
 * same player ids, the same quiz is always chosen.  This means two clients
 * independently running this function will always agree on which quiz to use
 * without needing to coordinate via the network.
 *
 * The algorithm: sum the char-codes of all player ids, mod by quiz count.
 * Cheap, stable, and has no external dependencies.
 */
export function formMatch(
  queue: QueuedPlayer[],
  mode: MatchMode,
  availableQuizzes: Quiz[],
): FormedMatch {
  const capacity = capacityFor(mode);

  if (queue.length < capacity) {
    throw new Error(
      `formMatch: not enough players — need ${capacity}, got ${queue.length}`,
    );
  }

  if (availableQuizzes.length === 0) {
    throw new Error('formMatch: availableQuizzes must not be empty');
  }

  const players = queue.slice(0, capacity);
  const quizId = selectQuizForMatch(players, availableQuizzes);

  return { players, quizId };
}

/**
 * Deterministically pick a quiz for a set of players.
 * Pure function — no randomness, no I/O.
 * Exported separately so it can be tested in isolation.
 */
export function selectQuizForMatch(
  players: QueuedPlayer[],
  availableQuizzes: Quiz[],
): string {
  const seed = players.reduce((acc, p) => {
    for (let i = 0; i < p.userId.length; i++) {
      acc += p.userId.charCodeAt(i);
    }
    return acc;
  }, 0);

  const index = seed % availableQuizzes.length;
  return availableQuizzes[index].id;
}

export function capacityFor(mode: MatchMode): number {
  return mode === '1v1' ? 2 : 4;
}
