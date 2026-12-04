import { Alert, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import { resetOnboarding } from '@/db/settings-repository';
import { sendSampleNotification } from '@/services/notifications';
import { useAppStore } from '@/store/app-store';
import { spacing } from '@/theme';

/** Developer tools (dev builds only): replay first-run flows without clearing app data. */
export function DeveloperSettings() {
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const playSplash = useAppStore((s) => s.playSplash);

  const restartOnboarding = () =>
    Alert.alert(
      'Restart the onboarding?',
      'Your answers, equipment, exercise list and history are kept and shown as defaults.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          onPress: () => {
            resetOnboarding(db);
            // The guard swaps the tabs for the onboarding screens.
            setOnboarded(false);
          },
        },
      ],
    );

  return (
    <Screen underHeader>
      <Card style={styles.card}>
        <SectionHeader title="Onboarding" />
        <Button label="Restart the onboarding" variant="secondary" onPress={restartOnboarding} />
      </Card>
      <Card style={styles.card}>
        <SectionHeader title="Splash" hint="Tap the animation to skip to the final pose." />
        <Button
          label="Play the full splash"
          variant="secondary"
          onPress={() => playSplash('full')}
        />
        <Button
          label="Play the short splash"
          variant="secondary"
          onPress={() => playSplash('short')}
        />
      </Card>
      <Card style={styles.card}>
        <SectionHeader
          title="Notifications"
          hint="Arrives in 5 s with its buttons. Lock the phone to try them in the background."
        />
        <Button
          label="Send a reminder"
          variant="secondary"
          onPress={() => void sendSampleNotification('reminder')}
        />
        <Button
          label="Send the evening question"
          variant="secondary"
          onPress={() => void sendSampleNotification('commitment')}
        />
      </Card>
      <AppText variant="caption" tone="muted">
        Only shown in development builds.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
