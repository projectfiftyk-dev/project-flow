import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMatch } from '@/hooks/use-match';
import { DEMO_USERS } from '@/data/seed/demo-users';
import { getMatchUser } from '@/stores/match-context';

const RANK_LABELS: Record<number, string> = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };

function rankLabel(rank: number): string {
  return RANK_LABELS[rank] ?? `${rank}th`;
}

function usernameFor(userId: string): string {
  return DEMO_USERS.find((u) => u.id === userId)?.username ?? userId.slice(0, 8);
}

export default function MatchResultsScreen() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const router = useRouter();
  const { match, participants, rankings, isLoading, error } = useMatch(matchId);
  const { userId: myUserId } = getMatchUser();

  if (error) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  const isComplete = match?.status === 'complete';
  const submittedCount = participants.filter((p) => p.score !== null).length;
  const totalCount = match?.capacity ?? 0;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {!isComplete && (
          <View style={styles.waitingBanner}>
            <ActivityIndicator size="small" color="#555" />
            <Text style={styles.waitingText}>
              Waiting for results… {submittedCount}/{totalCount} submitted
            </Text>
          </View>
        )}

        {isComplete ? (
          <>
            <Text style={styles.heading}>Final Rankings</Text>
            <View style={styles.rankList}>
              {rankings.map((r) => {
                const isMe = r.userId === myUserId;
                return (
                  <View key={r.userId} style={[styles.rankRow, isMe && styles.rankRowMe]}>
                    <Text style={[styles.rankPosition, r.rank === 1 && styles.rankFirst]}>
                      {rankLabel(r.rank)}
                    </Text>
                    <View style={styles.rankInfo}>
                      <Text style={styles.rankName}>
                        {usernameFor(r.userId)}{isMe ? ' (you)' : ''}
                      </Text>
                      <Text style={styles.rankScore}>
                        {r.score.numCorrect} / {r.score.total} correct
                      </Text>
                    </View>
                    <Text style={styles.rankOutcome}>
                      {r.outcome === 'win' ? '🏆' : r.outcome === 'tie' ? '🤝' : ''}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <>
            <Text style={styles.heading}>Scores so far</Text>
            <View style={styles.rankList}>
              {participants.map((p) => {
                const isMe = p.userId === myUserId;
                return (
                  <View key={p.id} style={[styles.rankRow, isMe && styles.rankRowMe]}>
                    <View style={styles.rankInfo}>
                      <Text style={styles.rankName}>
                        {usernameFor(p.userId)}{isMe ? ' (you)' : ''}
                      </Text>
                    </View>
                    {p.score !== null ? (
                      <Text style={styles.rankScore}>{p.score} correct</Text>
                    ) : (
                      <ActivityIndicator size="small" color="#bbb" />
                    )}
                  </View>
                );
              })}
            </View>
          </>
        )}

        {isComplete && (
          <Pressable style={styles.backButton} onPress={() => router.replace('/')}>
            <Text style={styles.backLabel}>Back to quizzes</Text>
          </Pressable>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 24, gap: 20 },
  waitingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 14,
  },
  waitingText: { fontSize: 14, color: '#555' },
  heading: { fontSize: 22, fontWeight: '700', color: '#111' },
  rankList: { gap: 10 },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fafafa',
  },
  rankRowMe: { borderColor: '#000', backgroundColor: '#f0f0f0' },
  rankPosition: { fontSize: 15, fontWeight: '700', color: '#555', width: 36 },
  rankFirst: { color: '#b8860b' },
  rankInfo: { flex: 1, gap: 2 },
  rankName: { fontSize: 16, fontWeight: '600', color: '#111' },
  rankScore: { fontSize: 13, color: '#666' },
  rankOutcome: { fontSize: 22 },
  backButton: {
    marginTop: 8,
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  backLabel: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { margin: 24, fontSize: 16, color: '#c00' },
});
