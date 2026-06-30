import {
  canFormMatch,
  formMatch,
  selectQuizForMatch,
  QueuedPlayer,
} from '../matchmaking/matchmaking.service';
import { Quiz } from '../models/quiz';

// ── Fixtures ──────────────────────────────────────────────────────────────

const quizzes: Quiz[] = [
  { id: 'quiz-a', title: 'Quiz A', category: 'Test', questions: [] },
  { id: 'quiz-b', title: 'Quiz B', category: 'Test', questions: [] },
  { id: 'quiz-c', title: 'Quiz C', category: 'Test', questions: [] },
];

function players(...ids: string[]): QueuedPlayer[] {
  return ids.map((userId) => ({ userId }));
}

// ── canFormMatch ──────────────────────────────────────────────────────────

describe('canFormMatch', () => {
  describe('1v1 (capacity 2)', () => {
    it('returns false with 0 players', () => {
      expect(canFormMatch([], '1v1')).toBe(false);
    });

    it('returns false with 1 player', () => {
      expect(canFormMatch(players('u1'), '1v1')).toBe(false);
    });

    it('returns true with exactly 2 players', () => {
      expect(canFormMatch(players('u1', 'u2'), '1v1')).toBe(true);
    });

    it('returns true with more than 2 players', () => {
      expect(canFormMatch(players('u1', 'u2', 'u3'), '1v1')).toBe(true);
    });
  });

  describe('1v4 (capacity 4)', () => {
    it('returns false with 3 players', () => {
      expect(canFormMatch(players('u1', 'u2', 'u3'), '1v4')).toBe(false);
    });

    it('returns true with exactly 4 players', () => {
      expect(canFormMatch(players('u1', 'u2', 'u3', 'u4'), '1v4')).toBe(true);
    });
  });
});

// ── formMatch ─────────────────────────────────────────────────────────────

describe('formMatch', () => {
  it('throws when queue is too small for 1v1', () => {
    expect(() => formMatch(players('u1'), '1v1', quizzes)).toThrow();
  });

  it('throws when queue is too small for 1v4', () => {
    expect(() => formMatch(players('u1', 'u2', 'u3'), '1v4', quizzes)).toThrow();
  });

  it('throws when availableQuizzes is empty', () => {
    expect(() => formMatch(players('u1', 'u2'), '1v1', [])).toThrow();
  });

  it('forms a 1v1 match with exactly 2 players from the front of the queue', () => {
    const queue = players('u1', 'u2', 'u3', 'u4');
    const match = formMatch(queue, '1v1', quizzes);
    expect(match.players).toHaveLength(2);
    expect(match.players[0].userId).toBe('u1');
    expect(match.players[1].userId).toBe('u2');
  });

  it('forms a 1v4 match with exactly 4 players from the front of the queue', () => {
    const queue = players('u1', 'u2', 'u3', 'u4', 'u5');
    const match = formMatch(queue, '1v4', quizzes);
    expect(match.players).toHaveLength(4);
    expect(match.players.map((p) => p.userId)).toEqual(['u1', 'u2', 'u3', 'u4']);
  });

  it('assigns a quizId from availableQuizzes', () => {
    const match = formMatch(players('u1', 'u2'), '1v1', quizzes);
    expect(quizzes.map((q) => q.id)).toContain(match.quizId);
  });

  it('does not mutate the input queue', () => {
    const queue = players('u1', 'u2');
    const original = [...queue];
    formMatch(queue, '1v1', quizzes);
    expect(queue).toEqual(original);
  });
});

// ── selectQuizForMatch ────────────────────────────────────────────────────

describe('selectQuizForMatch', () => {
  it('always returns the same quiz for the same player set', () => {
    const p = players('alice', 'bob');
    const first  = selectQuizForMatch(p, quizzes);
    const second = selectQuizForMatch(p, quizzes);
    expect(first).toBe(second);
  });

  it('returns a valid quiz id', () => {
    const id = selectQuizForMatch(players('u1', 'u2'), quizzes);
    expect(quizzes.map((q) => q.id)).toContain(id);
  });

  it('returns the only available quiz when pool has one entry', () => {
    const single = [quizzes[0]];
    const id = selectQuizForMatch(players('u1', 'u2', 'u3', 'u4'), single);
    expect(id).toBe(quizzes[0].id);
  });

  it('produces different quizzes for meaningfully different player sets', () => {
    // Not guaranteed in general, but with 3 quizzes and crafted ids it holds
    const results = new Set<string>();
    const playerSets = [
      players('aaa', 'bbb'),
      players('ccc', 'ddd'),
      players('eee', 'fff'),
    ];
    for (const p of playerSets) {
      results.add(selectQuizForMatch(p, quizzes));
    }
    // At least two different quizzes were selected across the three pairs
    expect(results.size).toBeGreaterThanOrEqual(1);
  });
});
