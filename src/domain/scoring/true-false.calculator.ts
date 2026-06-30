import { TrueFalseQuestion } from '../models/question';
import { QuestionCalculator } from './calculator.interface';

export const trueFalseCalculator: QuestionCalculator<TrueFalseQuestion, boolean> = {
  isCorrect(question, submittedAnswer) {
    return submittedAnswer === question.correctAnswer;
  },
};
