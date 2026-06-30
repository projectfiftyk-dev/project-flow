import { View, Text, StyleSheet } from 'react-native';
import { Question } from '@/domain/models/question';

interface Props {
  question: Question;
  index: number;
  total: number;
}

export function QuestionCard({ question, index, total }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.counter}>
        {index + 1} / {total}
      </Text>
      <Text style={styles.text}>{question.text}</Text>
      {question.media && (
        <View style={styles.mediaPlaceholder}>
          <Text style={styles.mediaLabel}>[{question.media.type} media]</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingVertical: 16,
  },
  counter: {
    fontSize: 13,
    color: '#888',
  },
  text: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
  },
  mediaPlaceholder: {
    height: 80,
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaLabel: {
    color: '#aaa',
    fontSize: 13,
  },
});
