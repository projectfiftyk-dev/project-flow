import { useState, useEffect, useMemo } from 'react';
import { Match, MatchParticipant } from '@/domain/matchmaking/types';
import {
  fetchMatchState,
  subscribeToMatch,
  subscribeToScores,
} from '@/services/matchService';
import {
  rankParticipants,
  RankedParticipant,
  ParticipantScore,
} from '@/domain/ranking/ranking.service';
import { quizzes } from '@/data/seed';

export interface UseMatchResult {
  match: Match | null;
  participants: MatchParticipant[];
  /** Non-empty only when match.status === 'complete'. */
  rankings: RankedParticipant[];
  isLoading: boolean;
  error: string | null;
}

export function useMatch(matchId: string): UseMatchResult {
  const [match, setMatch] = useState<Match | null>(null);
  const [participants, setParticipants] = useState<MatchParticipant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchMatchState(matchId)
      .then(({ match: m, participants: p }) => {
        if (cancelled) return;
        setMatch(m);
        setParticipants(p);
        setIsLoading(false);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
        setIsLoading(false);
      });

    const unsubMatch = subscribeToMatch(matchId, (updated) => {
      if (!cancelled) setMatch(updated);
    });

    const unsubScores = subscribeToScores(matchId, (incoming) => {
      if (cancelled) return;
      setParticipants((prev) => {
        const idx = prev.findIndex((p) => p.id === incoming.id);
        if (idx === -1) return [...prev, incoming];
        const next = [...prev];
        next[idx] = incoming;
        return next;
      });
    });

    return () => {
      cancelled = true;
      unsubMatch();
      unsubScores();
    };
  }, [matchId]);

  const rankings = useMemo((): RankedParticipant[] => {
    if (!match || match.status !== 'complete') return [];

    const quiz = quizzes.find((q) => q.id === match.quizId);
    const total = quiz?.questions.length ?? 0;

    const scoredParticipants: ParticipantScore[] = participants
      .filter((p): p is MatchParticipant & { score: number } => p.score !== null)
      .map((p) => ({
        userId: p.userId,
        score: {
          numCorrect: p.score,
          total,
          percentage: total === 0 ? 0 : p.score / total,
          breakdown: [],
        },
      }));

    return rankParticipants(scoredParticipants);
  }, [match, participants]);

  return { match, participants, rankings, isLoading, error };
}
