import { MultipleChoiceQuestion } from '../models/question';
import { QuestionCalculator } from './calculator.interface';

export const multipleChoiceCalculator: QuestionCalculator<MultipleChoiceQuestion, string> = {
  isCorrect(question, submittedAnswer) {
    return submittedAnswer === question.correctOptionId;
  },
};
