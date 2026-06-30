import { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMatch } from '@/hooks/use-match';
import { DEMO_USERS } from '@/data/seed/demo-users';
import { getMatchUser } from '@/stores/match-context';
import type { MatchMode } from '@/domain/matchmaking/types';

// DEV-ONLY import — Metro eliminates this in production builds because the
// render site is guarded by __DEV__.  The import being at the top level is
// intentional: it keeps TypeScript happy while the __DEV__ guard at the call
// site is what Metro's dead-code pass actually acts on.
import { SimulateOpponentsButton } from '@/dev/SimulateOpponentsButton';

export default function WaitingScreen() {
  const { matchId, quizId, mode } = useLocalSearchParams<{
    matchId: string;
    quizId: string;
    mode: string;
  }>();
  const router = useRouter();
  const { match, participants, isLoading, error } = useMatch(matchId);
  const { userId } = getMatchUser();

  // Navigate to play as soon as the match flips to in_progress
  useEffect(() => {
    if (match?.status === 'in_progress') {
      router.replace(`/match/${matchId}/play?quizId=${match.quizId}`);
    }
  }, [match?.status]);

  const capacity = (mode as MatchMode) === '1v1' ? 2 : 4;
  const joined = participants.length;
  const slotsToFill = capacity - joined;

  function usernameFor(uid: string): string {
    return DEMO_USERS.find((u) => u.id === uid)?.username ?? uid.slice(0, 8);
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>

        <ActivityIndicator size="large" color="#000" />

        <Text style={styles.heading}>Waiting for players</Text>
        <Text style={styles.sub}>
          {joined} / {capacity} joined
        </Text>

        <View style={styles.slots}>
          {Array.from({ length: capacity }).map((_, i) => {
            const participant = participants[i];
            const isMe = participant?.userId === userId;
            return (
              <View key={i} style={[styles.slot, participant && styles.slotFilled]}>
                {participant ? (
                  <Text style={styles.slotName}>
                    {usernameFor(participant.userId)}{isMe ? ' (you)' : ''}
                  </Text>
                ) : (
                  <Text style={styles.slotEmpty}>Waiting…</Text>
                )}
              </View>
            );
          })}
        </View>

        {!isLoading && slotsToFill > 0 && !__DEV__ && (
          <Text style={styles.hint}>
            Open another device and join as a different player to start the match.
          </Text>
        )}

        {/* ── DEV panel ─────────────────────────────────────────────────────
            Rendered only in development builds.  Calls real service
            functions — joinQueue and submitScore — so you are testing the
            actual matchmaking code path, not a shortcut.
        ──────────────────────────────────────────────────────────────────── */}
        {__DEV__ && !isLoading && slotsToFill > 0 && userId && (
          <SimulateOpponentsButton
            currentUserId={userId}
            mode={mode as MatchMode}
            quizId={quizId}
            slotsToFill={slotsToFill}
          />
        )}

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 20 },
  heading: { fontSize: 22, fontWeight: '700', color: '#111' },
  sub: { fontSize: 16, color: '#555' },
  slots: { width: '100%', gap: 10, marginTop: 8 },
  slot: {
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fafafa',
    alignItems: 'center',
  },
  slotFilled: { borderColor: '#000', backgroundColor: '#f0f0f0' },
  slotName: { fontSize: 16, fontWeight: '600', color: '#111' },
  slotEmpty: { fontSize: 15, color: '#bbb' },
  hint: { fontSize: 13, color: '#999', textAlign: 'center', marginTop: 8, lineHeight: 18 },
  error: { margin: 24, fontSize: 16, color: '#c00' },
});
