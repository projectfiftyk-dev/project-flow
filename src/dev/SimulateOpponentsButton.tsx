// DEV-ONLY component — never imported in production paths.
// Rendered only behind a __DEV__ guard in the waiting screen.

import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { simulateOpponents } from './simulate-opponents';
import type { MatchMode } from '@/domain/matchmaking/types';

interface Props {
  currentUserId: string;
  mode: MatchMode;
  quizId: string;
  slotsToFill: number;
}

type Status = 'idle' | 'joining' | 'scoring' | 'done' | 'error';

export function SimulateOpponentsButton({ currentUserId, mode, quizId, slotsToFill }: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const [log, setLog] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function addLog(line: string) {
    setLog((prev) => [...prev, line]);
  }

  async function handleSimulate() {
    setStatus('joining');
    setLog([]);
    setErrorMsg(null);

    try {
      await simulateOpponents({
        currentUserId,
        mode,
        quizId,
        slotsToFill,
        onBotJoined: (username) => {
          addLog(`${username} joined`);
          setStatus('scoring');
        },
        onBotScored: (username, score) => {
          addLog(`${username} scored ${score}`);
        },
      });
      setStatus('done');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      setStatus('error');
    }
  }

  const busy = status === 'joining' || status === 'scoring';
  const noun = slotsToFill === 1 ? 'opponent' : 'opponents';

  return (
    <View style={styles.panel}>
      <Text style={styles.badge}>DEV</Text>
      <Text style={styles.title}>Simulate {slotsToFill} {noun}</Text>
      <Text style={styles.sub}>
        Calls joinQueue + submitScore as real clients — same code path, no shortcuts.
      </Text>

      <Pressable
        style={[styles.button, busy && styles.buttonBusy]}
        onPress={handleSimulate}
        disabled={busy || status === 'done'}
      >
        <Text style={styles.buttonLabel}>
          {status === 'idle' && `Fill ${slotsToFill} slot${slotsToFill > 1 ? 's' : ''} with bots`}
          {status === 'joining' && 'Bots joining…'}
          {status === 'scoring' && 'Bots playing…'}
          {status === 'done' && 'Done — match resolving'}
          {status === 'error' && 'Error — tap to retry'}
        </Text>
      </Pressable>

      {log.length > 0 && (
        <View style={styles.logBox}>
          {log.map((line, i) => (
            <Text key={i} style={styles.logLine}>
              {'›'} {line}
            </Text>
          ))}
        </View>
      )}

      {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#f0a500',
    borderRadius: 10,
    padding: 16,
    backgroundColor: '#fffbf0',
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    fontSize: 10,
    fontWeight: '800',
    color: '#b07800',
    backgroundColor: '#ffe58f',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    letterSpacing: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  sub: {
    fontSize: 12,
    color: '#888',
    lineHeight: 16,
  },
  button: {
    backgroundColor: '#f0a500',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonBusy: {
    opacity: 0.6,
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  logBox: {
    marginTop: 4,
    gap: 2,
  },
  logLine: {
    fontSize: 12,
    color: '#555',
    fontFamily: 'monospace' as const,
  },
  errorText: {
    fontSize: 12,
    color: '#c00',
  },
});
