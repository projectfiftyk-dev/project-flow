import { scoreAttempt, isValidCompletion } from '../scoring/score.service';
import { Quiz } from '../models/quiz';
import { Attempt } from '../models/attempt';

const quiz: Quiz = {
  id: 'quiz-1',
  title: 'Test Quiz',
  category: 'Test',
  questions: [
    {
      id: 'q1',
      type: 'multiple-choice',
      text: 'Which is correct?',
      options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
      correctOptionId: 'a',
    },
    {
      id: 'q2',
      type: 'true-false',
      text: 'Is this true?',
      correctAnswer: true,
    },
    {
      id: 'q3',
      type: 'numeric',
      text: 'What number?',
      correctAnswer: 7,
    },
  ],
};

function makeAttempt(responses: Attempt['responses']): Attempt {
  return {
    id: 'attempt-1',
    quizId: quiz.id,
    userId: 'user-1',
    responses,
    startedAt: new Date(),
    completedAt: new Date(),
  };
}

describe('scoreAttempt', () => {
  it('returns a perfect score when all answers are correct', () => {
    const attempt = makeAttempt([
      { questionId: 'q1', submittedAnswer: 'a' },
      { questionId: 'q2', submittedAnswer: true },
      { questionId: 'q3', submittedAnswer: 7 },
    ]);
    const score = scoreAttempt(quiz, attempt);
    expect(score.numCorrect).toBe(3);
    expect(score.total).toBe(3);
    expect(score.percentage).toBe(1);
    expect(score.breakdown.every((r) => r.correct)).toBe(true);
  });

  it('returns zero correct when all answers are wrong', () => {
    const attempt = makeAttempt([
      { questionId: 'q1', submittedAnswer: 'b' },
      { questionId: 'q2', submittedAnswer: false },
      { questionId: 'q3', submittedAnswer: 99 },
    ]);
    const score = scoreAttempt(quiz, attempt);
    expect(score.numCorrect).toBe(0);
    expect(score.percentage).toBe(0);
    expect(score.breakdown.every((r) => !r.correct)).toBe(true);
  });

  it('scores a partial attempt correctly', () => {
    const attempt = makeAttempt([
      { questionId: 'q1', submittedAnswer: 'a' },  // correct
      { questionId: 'q2', submittedAnswer: false }, // wrong
      { questionId: 'q3', submittedAnswer: 7 },     // correct
    ]);
    const score = scoreAttempt(quiz, attempt);
    expect(score.numCorrect).toBe(2);
    expect(score.total).toBe(3);
    expect(score.percentage).toBeCloseTo(2 / 3);
  });

  it('populates the breakdown with submittedAnswer and correctAnswer', () => {
    const attempt = makeAttempt([
      { questionId: 'q1', submittedAnswer: 'b' },
      { questionId: 'q2', submittedAnswer: true },
      { questionId: 'q3', submittedAnswer: 99 },
    ]);
    const score = scoreAttempt(quiz, attempt);
    const [mc, tf, num] = score.breakdown;

    expect(mc.submittedAnswer).toBe('b');
    expect(mc.correctAnswer).toBe('a');
    expect(mc.correct).toBe(false);

    expect(tf.submittedAnswer).toBe(true);
    expect(tf.correctAnswer).toBe(true);
    expect(tf.correct).toBe(true);

    expect(num.submittedAnswer).toBe(99);
    expect(num.correctAnswer).toBe(7);
    expect(num.correct).toBe(false);
  });

  it('marks a question as incorrect when it has no response', () => {
    const attempt = makeAttempt([
      { questionId: 'q1', submittedAnswer: 'a' },
      // q2 and q3 have no response
    ]);
    const score = scoreAttempt(quiz, attempt);
    expect(score.numCorrect).toBe(1);
    expect(score.breakdown[1].correct).toBe(false);
    expect(score.breakdown[2].correct).toBe(false);
  });
});

describe('isValidCompletion', () => {
  const perfectScore = { numCorrect: 3, total: 3, percentage: 1, breakdown: [] };
  const failingScore = { numCorrect: 1, total: 3, percentage: 1 / 3, breakdown: [] };
  const borderScore = { numCorrect: 3, total: 4, percentage: 0.75, breakdown: [] };

  it('returns true for a perfect score', () => {
    expect(isValidCompletion(perfectScore)).toBe(true);
  });

  it('returns false for a score below the default 75% threshold', () => {
    expect(isValidCompletion(failingScore)).toBe(false);
  });

  it('returns true when percentage equals the threshold exactly', () => {
    expect(isValidCompletion(borderScore)).toBe(true);
  });

  it('respects a custom threshold', () => {
    expect(isValidCompletion(borderScore, 0.76)).toBe(false);
    expect(isValidCompletion(borderScore, 0.50)).toBe(true);
  });
});
