import { useState, useCallback } from 'react';
import { Quiz } from '@/domain/models/quiz';
import { Attempt, QuestionResponse } from '@/domain/models/attempt';
import { Question } from '@/domain/models/question';

interface QuizAttemptState {
  currentQuestion: Question;
  questionIndex: number;
  totalQuestions: number;
  isComplete: boolean;
  submitAnswer: (answer: string | boolean | number) => void;
  finish: () => Attempt;
}

export function useQuizAttempt(quiz: Quiz, userId: string): QuizAttemptState {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<QuestionResponse[]>([]);
  const [startedAt] = useState(() => new Date());

  const totalQuestions = quiz.questions.length;
  const isComplete = questionIndex >= totalQuestions;
  const currentQuestion = quiz.questions[Math.min(questionIndex, totalQuestions - 1)];

  const submitAnswer = useCallback(
    (answer: string | boolean | number) => {
      const question = quiz.questions[questionIndex];
      if (!question || isComplete) return;

      setResponses((prev) => [
        ...prev,
        { questionId: question.id, submittedAnswer: answer },
      ]);
      setQuestionIndex((i) => i + 1);
    },
    [quiz.questions, questionIndex, isComplete],
  );

  const finish = useCallback((): Attempt => {
    return {
      id: `attempt-${Date.now()}`,
      quizId: quiz.id,
      userId,
      responses,
      startedAt,
      completedAt: new Date(),
    };
  }, [quiz.id, userId, responses, startedAt]);

  return { currentQuestion, questionIndex, totalQuestions, isComplete, submitAnswer, finish };
}
