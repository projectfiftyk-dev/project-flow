import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { quizzes } from '@/data/seed';

export default function QuizLobbyScreen() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();
  const router = useRouter();
  const quiz = quizzes.find((q) => q.id === quizId);

  if (!quiz) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>Quiz not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.info}>
          <Text style={styles.category}>{quiz.category}</Text>
          <Text style={styles.title}>{quiz.title}</Text>
          <Text style={styles.meta}>{quiz.questions.length} questions</Text>
        </View>
        <Pressable
          style={styles.startButton}
          onPress={() => router.push(`/quiz/${quiz.id}/play`)}
        >
          <Text style={styles.startLabel}>Start Quiz</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  info: {
    gap: 8,
    marginTop: 24,
  },
  category: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111',
  },
  meta: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  startButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  startLabel: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  error: {
    margin: 24,
    fontSize: 16,
    color: '#c00',
  },
});
