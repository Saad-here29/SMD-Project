import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GameProvider } from '../src/state/GameContext';
import { colors } from '../src/theme';

/**
 * Root layout: wraps every screen. The GameProvider here is what lets all
 * screens share the same game state.
 */
export default function RootLayout() {
  return (
    <GameProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        {/* The game screens must not be left with the swipe-back gesture mid-game. */}
        <Stack.Screen name="game" options={{ gestureEnabled: false }} />
        <Stack.Screen name="round-summary" options={{ gestureEnabled: false }} />
        <Stack.Screen name="game-over" options={{ gestureEnabled: false }} />
      </Stack>
    </GameProvider>
  );
}
