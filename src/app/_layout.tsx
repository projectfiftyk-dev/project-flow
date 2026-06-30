import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Quizzes' }} />
        <Stack.Screen name="quiz/[quizId]" options={{ title: 'Quiz' }} />
        <Stack.Screen name="quiz/[quizId]/play" options={{ title: 'Playing', headerBackVisible: false }} />
        <Stack.Screen name="quiz/[quizId]/results" options={{ title: 'Results', headerBackVisible: false }} />
        <Stack.Screen name="match" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
