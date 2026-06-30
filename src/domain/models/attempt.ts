export interface QuestionResponse {
  questionId: string;
  // Keeping the full submitted value (not just correct/incorrect) so future
  // 1v1/1v4 modes can compare numeric answers against each other.
  submittedAnswer: string | boolean | number;
}

export interface Attempt {
  id: string;
  quizId: string;
  userId: string;
  responses: QuestionResponse[];
  startedAt: Date;
  completedAt?: Date;
}
