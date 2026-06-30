import { getCalculator } from '../scoring/calculator.registry';
import { MultipleChoiceQuestion, TrueFalseQuestion, NumericQuestion } from '../models/question';

describe('getCalculator', () => {
  it('resolves a working calculator for multiple-choice', () => {
    const q: MultipleChoiceQuestion = {
      id: 'q1', type: 'multiple-choice', text: 'Q',
      options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
      correctOptionId: 'a',
    };
    const calc = getCalculator('multiple-choice');
    expect(calc.isCorrect(q, 'a')).toBe(true);
    expect(calc.isCorrect(q, 'b')).toBe(false);
  });

  it('resolves a working calculator for true-false', () => {
    const q: TrueFalseQuestion = { id: 'q1', type: 'true-false', text: 'Q', correctAnswer: false };
    const calc = getCalculator('true-false');
    expect(calc.isCorrect(q, false)).toBe(true);
    expect(calc.isCorrect(q, true)).toBe(false);
  });

  it('resolves a working calculator for numeric', () => {
    const q: NumericQuestion = { id: 'q1', type: 'numeric', text: 'Q', correctAnswer: 42 };
    const calc = getCalculator('numeric');
    expect(calc.isCorrect(q, 42)).toBe(true);
    expect(calc.isCorrect(q, 0)).toBe(false);
  });
});
