import { Question } from '../models/question';

export interface QuestionCalculator<TQuestion extends Question, TAnswer> {
  isCorrect(question: TQuestion, submittedAnswer: TAnswer): boolean;
}
