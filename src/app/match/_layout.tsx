import { Stack } from 'expo-router';

export default function MatchLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Play vs Others' }} />
      <Stack.Screen
        name="[matchId]/waiting"
        options={{ title: 'Waiting for players...', headerBackVisible: false }}
      />
      <Stack.Screen
        name="[matchId]/play"
        options={{ title: 'Match', headerBackVisible: false }}
      />
      <Stack.Screen
        name="[matchId]/results"
        options={{ title: 'Results', headerBackVisible: false }}
      />
    </Stack>
  );
}
