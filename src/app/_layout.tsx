import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { StartupError } from '@/screens/startup-error';
import { AnimatedSplash } from '@/splash/animated-splash';
import { useAppFonts } from '@/hooks/use-app-fonts';
import { useDatabase } from '@/hooks/use-database';
import { useNotifications } from '@/hooks/use-notifications';
import { useAppStore } from '@/store/app-store';
import { colors, fontFamily } from '@/theme';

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

/** Native header for pages pushed over the tabs. */
const pageHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerTitleStyle: { fontFamily: fontFamily.displaySemi },
  headerShadowVisible: false,
} as const;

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
      <StartupSplash />
    </ThemeProvider>
  );
}

/** The splash requested in the app store (startup, rewards, developer menu). */
function StartupSplash() {
  const splash = useAppStore((s) => s.splash);
  const run = useAppStore((s) => s.splashRun);
  const endSplash = useAppStore((s) => s.endSplash);
  return splash ? <AnimatedSplash key={run} variant={splash} onFinish={endSplash} /> : null;
}

/** Mounted once the database is ready: the onboarding flag is loaded by then. */
function RootNavigator() {
  const onboarded = useAppStore((s) => s.onboarded) === true;
  useNotifications(onboarded);
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="workout" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="exercise/[id]" options={{ ...pageHeader, title: 'Exercise' }} />
        <Stack.Screen name="exercise/new" options={{ ...pageHeader, title: 'New exercise' }} />
        <Stack.Screen
          name="progress/exercise/[id]"
          options={{ ...pageHeader, title: 'Exercise' }}
        />
        <Stack.Screen name="progress/sessions" options={{ ...pageHeader, title: 'Sessions' }} />
        <Stack.Screen name="progress/session/[id]" options={{ ...pageHeader, title: 'Session' }} />
        <Stack.Screen
          name="progress/measurements"
          options={{ ...pageHeader, title: 'Measurements' }}
        />
        <Stack.Screen name="settings/workout" options={{ ...pageHeader, title: 'Workout' }} />
        <Stack.Screen
          name="settings/backup"
          options={{ ...pageHeader, title: 'Backup and reset' }}
        />
        <Stack.Screen name="settings/equipment" options={{ ...pageHeader, title: 'Equipment' }} />
        <Stack.Screen
          name="settings/weights"
          options={{ ...pageHeader, title: 'Weights and plates' }}
        />
        <Stack.Screen name="settings/reminders" options={{ ...pageHeader, title: 'Reminders' }} />
        <Stack.Screen
          name="settings/reminder-health"
          options={{ ...pageHeader, title: 'Reminder health' }}
        />
        <Stack.Screen
          name="settings/library"
          options={{ ...pageHeader, title: 'Exercise library' }}
        />
        <Stack.Protected guard={__DEV__}>
          <Stack.Screen name="settings/developer" options={{ ...pageHeader, title: 'Developer' }} />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}
