export interface QuestionResult {
  questionId: string;
  correct: boolean;
  submittedAnswer: string | boolean | number;
  correctAnswer: string | boolean | number;
}

export interface Score {
  numCorrect: number;
  total: number;
  percentage: number;
  breakdown: QuestionResult[];
}
