import { Score } from '@/domain/models/score';

// Module-level store for passing Score across screens (play → results).
// Week 1 only — no persistence, resets on app reload.
let _score: Score | null = null;

export function setLastScore(score: Score): void {
  _score = score;
}

export function getLastScore(): Score | null {
  return _score;
}
