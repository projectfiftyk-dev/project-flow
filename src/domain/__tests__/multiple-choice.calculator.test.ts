import { multipleChoiceCalculator } from '../scoring/multiple-choice.calculator';
import { MultipleChoiceQuestion } from '../models/question';

const question: MultipleChoiceQuestion = {
  id: 'q1',
  type: 'multiple-choice',
  text: 'Which planet has the most moons?',
  options: [
    { id: 'a', text: 'Jupiter' },
    { id: 'b', text: 'Saturn' },
    { id: 'c', text: 'Uranus' },
  ],
  correctOptionId: 'b',
};

describe('multipleChoiceCalculator', () => {
  it('returns true when the submitted option id matches correctOptionId', () => {
    expect(multipleChoiceCalculator.isCorrect(question, 'b')).toBe(true);
  });

  it('returns false when the submitted option id does not match', () => {
    expect(multipleChoiceCalculator.isCorrect(question, 'a')).toBe(false);
    expect(multipleChoiceCalculator.isCorrect(question, 'c')).toBe(false);
  });

  it('returns false for an empty string', () => {
    expect(multipleChoiceCalculator.isCorrect(question, '')).toBe(false);
  });
});
