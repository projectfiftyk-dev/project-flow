import { FlatList, View, Text, Pressable, StyleSheet, SectionList } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { quizzes } from '@/data/seed';
import { Quiz } from '@/domain/models/quiz';

type Section = { title: string; data: Quiz[] };

function buildSections(quizList: Quiz[]): Section[] {
  const map = new Map<string, Quiz[]>();
  for (const quiz of quizList) {
    const existing = map.get(quiz.category) ?? [];
    map.set(quiz.category, [...existing, quiz]);
  }
  return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
}

const sections = buildSections(quizzes);

export default function QuizListScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/quiz/${item.id}`)}
          >
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMeta}>{item.questions.length} questions</Text>
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  list: {
    padding: 16,
    gap: 8,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fafafa',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
  },
  cardMeta: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  separator: {
    height: 8,
  },
});
