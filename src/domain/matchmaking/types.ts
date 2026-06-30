export type MatchMode = '1v1' | '1v4';
export type MatchStatus = 'waiting' | 'in_progress' | 'complete';

export interface Match {
  id: string;
  mode: MatchMode;
  status: MatchStatus;
  quizId: string;
  capacity: number;
  createdAt: string;
}

export interface MatchParticipant {
  id: string;
  matchId: string;
  userId: string;
  score: number | null;
  submittedAt: string | null;
  joinedAt: string;
}

export interface MatchState {
  match: Match;
  participants: MatchParticipant[];
}
