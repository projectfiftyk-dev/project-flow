import { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { quizzes } from '@/data/seed';
import { useQuizAttempt } from '@/hooks/use-quiz-attempt';
import { scoreAttempt } from '@/domain/scoring/score.service';
import { submitScore } from '@/services/matchService';
import { getMatchUser } from '@/stores/match-context';
import { QuestionCard } from '@/components/quiz/question-card';
import { MultipleChoiceInput } from '@/components/quiz/multiple-choice-input';
import { TrueFalseInput } from '@/components/quiz/true-false-input';
import { NumericInput } from '@/components/quiz/numeric-input';

export default function MatchPlayScreen() {
  const { matchId, quizId } = useLocalSearchParams<{ matchId: string; quizId: string }>();
  const router = useRouter();
  const { userId } = getMatchUser();

  const quiz = quizzes.find((q) => q.id === quizId) ?? quizzes[0];

  const { currentQuestion, questionIndex, totalQuestions, isComplete, submitAnswer, finish } =
    useQuizAttempt(quiz, userId ?? 'guest');

  useEffect(() => {
    if (!isComplete || !userId) return;

    const attempt = finish();
    const score = scoreAttempt(quiz, attempt);

    // Fire-and-forget: submit score to Supabase, then navigate.
    // Results screen shows a "waiting..." state until all scores arrive.
    submitScore(matchId, userId, score.numCorrect).catch(() => {
      // Non-fatal — results screen will still show whatever scores land.
    });

    router.replace(`/match/${matchId}/results`);
  }, [isComplete]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <QuestionCard question={currentQuestion} index={questionIndex} total={totalQuestions} />

        <View style={styles.inputArea}>
          {currentQuestion.type === 'multiple-choice' && (
            <MultipleChoiceInput options={currentQuestion.options} onSelect={submitAnswer} />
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
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 24, gap: 24, flexGrow: 1 },
  inputArea: { gap: 10 },
});
