import { rankParticipants, rankDuel, ParticipantScore } from '../ranking/ranking.service';
import { Score } from '../models/score';

// ── Helpers ───────────────────────────────────────────────────────────────

function score(numCorrect: number, total = 6): Score {
  return {
    numCorrect,
    total,
    percentage: total === 0 ? 0 : numCorrect / total,
    breakdown: [],
  };
}

function participant(userId: string, numCorrect: number): ParticipantScore {
  return { userId, score: score(numCorrect) };
}

// ── rankParticipants — edge cases ─────────────────────────────────────────

describe('rankParticipants', () => {
  it('returns an empty array for an empty input', () => {
    expect(rankParticipants([])).toEqual([]);
  });

  it('ranks a single participant as rank 1, outcome win', () => {
    const result = rankParticipants([participant('solo', 4)]);
    expect(result).toHaveLength(1);
    expect(result[0].rank).toBe(1);
    expect(result[0].outcome).toBe('win');
  });

  // ── 1v1 — win ────────────────────────────────────────────────────────

  it('1v1: higher score wins', () => {
    const result = rankParticipants([participant('alice', 5), participant('bob', 3)]);
    const alice = result.find((r) => r.userId === 'alice')!;
    const bob   = result.find((r) => r.userId === 'bob')!;

    expect(alice.rank).toBe(1);
    expect(alice.outcome).toBe('win');
    expect(bob.rank).toBe(2);
    expect(bob.outcome).toBe('loss');
  });

  it('1v1: result is the same regardless of input order', () => {
    const r1 = rankParticipants([participant('alice', 5), participant('bob', 3)]);
    const r2 = rankParticipants([participant('bob', 3), participant('alice', 5)]);
    const byUser = (res: typeof r1, id: string) => res.find((r) => r.userId === id)!;

    expect(byUser(r1, 'alice').rank).toBe(byUser(r2, 'alice').rank);
    expect(byUser(r1, 'bob').rank).toBe(byUser(r2, 'bob').rank);
  });

  // ── 1v1 — loss ───────────────────────────────────────────────────────

  it('1v1: lower score is a loss', () => {
    const result = rankParticipants([participant('alice', 2), participant('bob', 5)]);
    const alice = result.find((r) => r.userId === 'alice')!;
    expect(alice.outcome).toBe('loss');
    expect(alice.rank).toBe(2);
  });

  // ── 1v1 — tie ────────────────────────────────────────────────────────

  it('1v1: equal scores are a tie — both rank 1, outcome tie', () => {
    const result = rankParticipants([participant('alice', 4), participant('bob', 4)]);
    const alice = result.find((r) => r.userId === 'alice')!;
    const bob   = result.find((r) => r.userId === 'bob')!;

    expect(alice.rank).toBe(1);
    expect(bob.rank).toBe(1);
    expect(alice.outcome).toBe('tie');
    expect(bob.outcome).toBe('tie');
  });

  // ── 1v4 — no ties ────────────────────────────────────────────────────

  it('1v4: four distinct scores produce ranks 1-4', () => {
    const result = rankParticipants([
      participant('p1', 6),
      participant('p2', 4),
      participant('p3', 2),
      participant('p4', 1),
    ]);
    const byUser = (id: string) => result.find((r) => r.userId === id)!;

    expect(byUser('p1').rank).toBe(1);
    expect(byUser('p1').outcome).toBe('win');
    expect(byUser('p2').rank).toBe(2);
    expect(byUser('p2').outcome).toBe('loss');
    expect(byUser('p3').rank).toBe(3);
    expect(byUser('p4').rank).toBe(4);
  });

  it('1v4: ranks are dense — no gaps when positions are spread', () => {
    const result = rankParticipants([
      participant('p1', 6),
      participant('p2', 5),
      participant('p3', 3),
      participant('p4', 1),
    ]);
    const ranks = result.map((r) => r.rank).sort((a, b) => a - b);
    expect(ranks).toEqual([1, 2, 3, 4]);
  });

  // ── 1v4 — with ties ──────────────────────────────────────────────────

  it('1v4: two players tied for 2nd both get rank 2 (dense — next is 3, not 4)', () => {
    const result = rankParticipants([
      participant('p1', 6),
      participant('p2', 4),
      participant('p3', 4),
      participant('p4', 1),
    ]);
    const byUser = (id: string) => result.find((r) => r.userId === id)!;

    expect(byUser('p1').rank).toBe(1);
    expect(byUser('p1').outcome).toBe('win');
    expect(byUser('p2').rank).toBe(2);
    expect(byUser('p2').outcome).toBe('loss');
    expect(byUser('p3').rank).toBe(2);
    expect(byUser('p3').outcome).toBe('loss');
    expect(byUser('p4').rank).toBe(3);   // dense: skips nothing
    expect(byUser('p4').outcome).toBe('loss');
  });

  it('1v4: all four players tied — all rank 1, all outcome tie', () => {
    const result = rankParticipants([
      participant('p1', 3),
      participant('p2', 3),
      participant('p3', 3),
      participant('p4', 3),
    ]);
    expect(result.every((r) => r.rank === 1)).toBe(true);
    expect(result.every((r) => r.outcome === 'tie')).toBe(true);
  });

  it('1v4: top-two tied — both outcome tie, rest outcome loss', () => {
    const result = rankParticipants([
      participant('p1', 5),
      participant('p2', 5),
      participant('p3', 3),
      participant('p4', 1),
    ]);
    const byUser = (id: string) => result.find((r) => r.userId === id)!;

    expect(byUser('p1').outcome).toBe('tie');
    expect(byUser('p2').outcome).toBe('tie');
    expect(byUser('p3').outcome).toBe('loss');
    expect(byUser('p4').outcome).toBe('loss');
  });

  it('1v4: three-way tie at top — all three outcome tie', () => {
    const result = rankParticipants([
      participant('p1', 5),
      participant('p2', 5),
      participant('p3', 5),
      participant('p4', 2),
    ]);
    const byUser = (id: string) => result.find((r) => r.userId === id)!;

    expect(byUser('p1').rank).toBe(1);
    expect(byUser('p2').rank).toBe(1);
    expect(byUser('p3').rank).toBe(1);
    expect(byUser('p1').outcome).toBe('tie');
    expect(byUser('p2').outcome).toBe('tie');
    expect(byUser('p3').outcome).toBe('tie');
    expect(byUser('p4').rank).toBe(2);
    expect(byUser('p4').outcome).toBe('loss');
  });
});

// ── rankDuel ──────────────────────────────────────────────────────────────

describe('rankDuel', () => {
  it('returns results indexed by userId regardless of input order', () => {
    const [a, b] = rankDuel(participant('alice', 6), participant('bob', 3));
    expect(a.userId).toBe('alice');
    expect(b.userId).toBe('bob');
  });

  it('winner has rank 1, loser rank 2', () => {
    const [alice, bob] = rankDuel(participant('alice', 5), participant('bob', 2));
    expect(alice.rank).toBe(1);
    expect(bob.rank).toBe(2);
  });

  it('tie gives both rank 1 and outcome tie', () => {
    const [alice, bob] = rankDuel(participant('alice', 3), participant('bob', 3));
    expect(alice.rank).toBe(1);
    expect(bob.rank).toBe(1);
    expect(alice.outcome).toBe('tie');
    expect(bob.outcome).toBe('tie');
  });
});
