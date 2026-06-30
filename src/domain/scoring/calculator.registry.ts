import { Question } from '../models/question';
import { multipleChoiceCalculator } from './multiple-choice.calculator';
import { trueFalseCalculator } from './true-false.calculator';
import { numericCalculator } from './numeric.calculator';

// Returns a calculator whose isCorrect method accepts (question, submittedAnswer).
// The return type uses unknown for the answer so callers go through the
// score.service, which handles the type-narrowing per question variant.
export function getCalculator(type: Question['type']): {
  isCorrect(question: Question, submittedAnswer: unknown): boolean;
} {
  switch (type) {
    case 'multiple-choice':
      return {
        isCorrect: (q, a) =>
          multipleChoiceCalculator.isCorrect(
            q as Parameters<typeof multipleChoiceCalculator.isCorrect>[0],
            a as string,
          ),
      };
    case 'true-false':
      return {
        isCorrect: (q, a) =>
          trueFalseCalculator.isCorrect(
            q as Parameters<typeof trueFalseCalculator.isCorrect>[0],
            a as boolean,
          ),
      };
    case 'numeric':
      return {
        isCorrect: (q, a) =>
          numericCalculator.isCorrect(
            q as Parameters<typeof numericCalculator.isCorrect>[0],
            a as number,
          ),
      };
  }
}
