import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/** Root layout: wraps every screen. Screens are the files inside /app. */
export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
