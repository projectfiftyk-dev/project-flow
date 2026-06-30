import { Quiz } from '../models/quiz';
import { Attempt } from '../models/attempt';
import { Score, QuestionResult } from '../models/score';
import { getCalculator } from './calculator.registry';

export function scoreAttempt(quiz: Quiz, attempt: Attempt): Score {
  const breakdown: QuestionResult[] = quiz.questions.map((question) => {
    const response = attempt.responses.find((r) => r.questionId === question.id);
    const submittedAnswer = response?.submittedAnswer ?? null;
    const calculator = getCalculator(question.type);

    const correct =
      submittedAnswer !== null &&
      calculator.isCorrect(question, submittedAnswer);

    const correctAnswer: string | boolean | number =
      question.type === 'multiple-choice'
        ? question.correctOptionId
        : question.correctAnswer;

    return {
      questionId: question.id,
      correct,
      submittedAnswer: submittedAnswer ?? '',
      correctAnswer,
    };
  });

  const numCorrect = breakdown.filter((r) => r.correct).length;
  const total = breakdown.length;
  const percentage = total === 0 ? 0 : numCorrect / total;

  return { numCorrect, total, percentage, breakdown };
}

export function isValidCompletion(score: Score, threshold = 0.75): boolean {
  return score.percentage >= threshold;
}
