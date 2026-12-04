import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { StartupError } from '@/screens/startup-error';
import { useAppFonts } from '@/hooks/use-app-fonts';
import { useDatabase } from '@/hooks/use-database';
import { useAppStore } from '@/store/app-store';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts();
  const database = useDatabase();
  const ready = (fontsLoaded || !!fontError) && (database.ready || !!database.error);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  if (database.error) return <StartupError error={database.error} />;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      <RootNavigator />
    </ThemeProvider>
  );
}

/** Mounted once the database is ready: the onboarding flag is loaded by then. */
function RootNavigator() {
  const onboarded = useAppStore((s) => s.onboarded) === true;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="workout" options={{ presentation: 'fullScreenModal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}
