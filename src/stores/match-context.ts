// Module-level store for passing match identity across screens.
// Follows the same pattern as quiz-result.ts — Week 2 only, no persistence.

interface MatchContext {
  userId: string | null;
  username: string | null;
}

let _ctx: MatchContext = { userId: null, username: null };

export function setMatchUser(userId: string, username: string): void {
  _ctx = { userId, username };
}

export function getMatchUser(): MatchContext {
  return _ctx;
}
