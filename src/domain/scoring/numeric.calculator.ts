import { NumericQuestion } from '../models/question';
import { QuestionCalculator } from './calculator.interface';

export const numericCalculator: QuestionCalculator<NumericQuestion, number> = {
  isCorrect(question, submittedAnswer) {
    return submittedAnswer === question.correctAnswer;
  },
};
