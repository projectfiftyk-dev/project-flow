import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DEMO_USERS } from '@/data/seed/demo-users';
import { setMatchUser } from '@/stores/match-context';
import { joinQueue } from '@/services/matchService';
import { quizzes } from '@/data/seed';
import { canFormMatch } from '@/domain/matchmaking/matchmaking.service';
import type { MatchMode } from '@/domain/matchmaking/types';

export default function MatchModeScreen() {
  const router = useRouter();
  const [selectedUserId, setSelectedUserId] = useState<string>(DEMO_USERS[0].id);
  const [selectedMode, setSelectedMode] = useState<MatchMode>('1v1');
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleJoin() {
    const user = DEMO_USERS.find((u) => u.id === selectedUserId);
    if (!user) return;

    setJoining(true);
    setError(null);

    try {
      // Pick any quiz as the candidate — joinQueue will use or create a match
      // and selectQuizForMatch will deterministically assign one.
      const quizId = quizzes[0].id;
      const { match } = await joinQueue(user.id, selectedMode, quizId);

      setMatchUser(user.id, user.username);
      router.push(`/match/${match.id}/waiting?quizId=${match.quizId}&mode=${match.mode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join queue');
    } finally {
      setJoining(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>

        <View style={styles.section}>
          <Text style={styles.label}>Play as</Text>
          <View style={styles.pills}>
            {DEMO_USERS.map((u) => (
              <Pressable
                key={u.id}
                style={[styles.pill, selectedUserId === u.id && styles.pillActive]}
                onPress={() => setSelectedUserId(u.id)}
              >
                <Text style={[styles.pillText, selectedUserId === u.id && styles.pillTextActive]}>
                  {u.username}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Mode</Text>
          <View style={styles.pills}>
            {(['1v1', '1v4'] as MatchMode[]).map((mode) => (
              <Pressable
                key={mode}
                style={[styles.pill, styles.pillWide, selectedMode === mode && styles.pillActive]}
                onPress={() => setSelectedMode(mode)}
              >
                <Text style={[styles.pillText, selectedMode === mode && styles.pillTextActive]}>
                  {mode === '1v1' ? '1 vs 1' : '1 vs 4'}
                </Text>
                <Text style={[styles.pillSub, selectedMode === mode && styles.pillSubActive]}>
                  {mode === '1v1' ? '2 players' : '4 players'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          style={[styles.joinButton, joining && styles.joinButtonDisabled]}
          onPress={handleJoin}
          disabled={joining}
        >
          {joining ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.joinLabel}>Find Match</Text>
          )}
        </Pressable>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, padding: 24, gap: 32, justifyContent: 'center' },
  section: { gap: 12 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fafafa',
  },
  pillWide: { flex: 1, alignItems: 'center' },
  pillActive: { backgroundColor: '#000', borderColor: '#000' },
  pillText: { fontSize: 15, fontWeight: '600', color: '#111' },
  pillTextActive: { color: '#fff' },
  pillSub: { fontSize: 12, color: '#888', marginTop: 2 },
  pillSubActive: { color: '#ccc' },
  joinButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  joinButtonDisabled: { opacity: 0.5 },
  joinLabel: { color: '#fff', fontSize: 17, fontWeight: '600' },
  error: { fontSize: 14, color: '#c00', textAlign: 'center' },
});
