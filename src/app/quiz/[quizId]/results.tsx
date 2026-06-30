import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLastScore } from '@/stores/quiz-result';
import { isValidCompletion } from '@/domain/scoring/score.service';

export default function ResultsScreen() {
  const router = useRouter();
  const score = getLastScore();

  if (!score) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>No result found. Please complete a quiz first.</Text>
        <Pressable style={styles.backButton} onPress={() => router.replace('/')}>
          <Text style={styles.backLabel}>Back to quizzes</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const passed = isValidCompletion(score);
  const pct = Math.round(score.percentage * 100);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.summary}>
          <Text style={styles.scoreText}>
            {score.numCorrect} / {score.total}
          </Text>
          <Text style={styles.pct}>{pct}%</Text>
          <Text style={[styles.verdict, passed ? styles.pass : styles.fail]}>
            {passed ? 'Passed' : 'Not passed'}
          </Text>
        </View>

        <Text style={styles.breakdownHeader}>Breakdown</Text>

        {score.breakdown.map((result, i) => (
          <View key={result.questionId} style={styles.resultRow}>
            <Text style={[styles.indicator, result.correct ? styles.correct : styles.incorrect]}>
              {result.correct ? '✓' : '✗'}
            </Text>
            <View style={styles.resultDetail}>
              <Text style={styles.questionLabel}>Question {i + 1}</Text>
              {!result.correct && (
                <Text style={styles.answerHint}>
                  Your answer: {String(result.submittedAnswer)}
                  {'  ·  '}
                  Correct: {String(result.correctAnswer)}
                </Text>
              )}
            </View>
          </View>
        ))}

        <Pressable style={styles.backButton} onPress={() => router.replace('/')}>
          <Text style={styles.backLabel}>Back to quizzes</Text>
        </Pressable>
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
    gap: 16,
  },
  summary: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#111',
  },
  pct: {
    fontSize: 22,
    color: '#555',
  },
  verdict: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  pass: {
    color: '#2a7a2a',
  },
  fail: {
    color: '#c00',
  },
  breakdownHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 8,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  indicator: {
    fontSize: 18,
    fontWeight: '700',
    width: 24,
    textAlign: 'center',
  },
  correct: {
    color: '#2a7a2a',
  },
  incorrect: {
    color: '#c00',
  },
  resultDetail: {
    flex: 1,
    gap: 2,
  },
  questionLabel: {
    fontSize: 15,
    color: '#111',
  },
  answerHint: {
    fontSize: 13,
    color: '#888',
  },
  backButton: {
    marginTop: 16,
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  backLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  error: {
    margin: 24,
    fontSize: 16,
    color: '#c00',
  },
});
