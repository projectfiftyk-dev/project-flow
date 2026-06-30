import { trueFalseCalculator } from '../scoring/true-false.calculator';
import { TrueFalseQuestion } from '../models/question';

const trueQuestion: TrueFalseQuestion = {
  id: 'q1',
  type: 'true-false',
  text: 'The Sun accounts for more than 99% of the solar system mass.',
  correctAnswer: true,
};

const falseQuestion: TrueFalseQuestion = {
  id: 'q2',
  type: 'true-false',
  text: 'A light-year is a measure of time.',
  correctAnswer: false,
};

describe('trueFalseCalculator', () => {
  it('returns true when answer matches a correct:true question', () => {
    expect(trueFalseCalculator.isCorrect(trueQuestion, true)).toBe(true);
  });

  it('returns false when answer does not match a correct:true question', () => {
    expect(trueFalseCalculator.isCorrect(trueQuestion, false)).toBe(false);
  });

  it('returns true when answer matches a correct:false question', () => {
    expect(trueFalseCalculator.isCorrect(falseQuestion, false)).toBe(true);
  });

  it('returns false when answer does not match a correct:false question', () => {
    expect(trueFalseCalculator.isCorrect(falseQuestion, true)).toBe(false);
  });
});
