import { numericCalculator } from '../scoring/numeric.calculator';
import { NumericQuestion } from '../models/question';

const question: NumericQuestion = {
  id: 'q1',
  type: 'numeric',
  text: 'In what year did humans first land on the Moon?',
  correctAnswer: 1969,
};

describe('numericCalculator', () => {
  it('returns true for an exact match', () => {
    expect(numericCalculator.isCorrect(question, 1969)).toBe(true);
  });

  it('returns false when the value is off by one', () => {
    expect(numericCalculator.isCorrect(question, 1968)).toBe(false);
    expect(numericCalculator.isCorrect(question, 1970)).toBe(false);
  });

  it('returns false for zero', () => {
    expect(numericCalculator.isCorrect(question, 0)).toBe(false);
  });
});
