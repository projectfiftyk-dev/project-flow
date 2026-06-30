import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { quizzes } from '@/data/seed';
import { useQuizAttempt } from '@/hooks/use-quiz-attempt';
import { scoreAttempt } from '@/domain/scoring/score.service';
import { setLastScore } from '@/stores/quiz-result';
import { QuestionCard } from '@/components/quiz/question-card';
import { MultipleChoiceInput } from '@/components/quiz/multiple-choice-input';
import { TrueFalseInput } from '@/components/quiz/true-false-input';
import { NumericInput } from '@/components/quiz/numeric-input';

// Hardcoded guest user for Week 1 (no auth yet).
const GUEST_USER_ID = 'guest';

export default function PlayScreen() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();
  const router = useRouter();
  const quiz = quizzes.find((q) => q.id === quizId);

  const { currentQuestion, questionIndex, totalQuestions, isComplete, submitAnswer, finish } =
    useQuizAttempt(quiz ?? quizzes[0], GUEST_USER_ID);

  useEffect(() => {
    if (isComplete) {
      const attempt = finish();
      const score = scoreAttempt(quiz ?? quizzes[0], attempt);
      setLastScore(score);
      router.replace(`/quiz/${quizId}/results`);
    }
  }, [isComplete]);

  if (!quiz) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>Quiz not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <QuestionCard question={currentQuestion} index={questionIndex} total={totalQuestions} />

        <View style={styles.inputArea}>
          {currentQuestion.type === 'multiple-choice' && (
            <MultipleChoiceInput
              options={currentQuestion.options}
              onSelect={submitAnswer}
            />
          )}
          {currentQuestion.type === 'true-false' && (
            <TrueFalseInput onSelect={submitAnswer} />
          )}
          {currentQuestion.type === 'numeric' && (
            <NumericInput onSubmit={submitAnswer} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scroll: {
    padding: 24,
    gap: 24,
    flexGrow: 1,
  },
  inputArea: {
    gap: 10,
  },
  error: {
    margin: 24,
    fontSize: 16,
    color: '#c00',
  },
});
