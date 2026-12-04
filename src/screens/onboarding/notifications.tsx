import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { HealthRow } from '@/components/health-row';
import { db } from '@/db/client';
import { completeOnboarding } from '@/db/settings-repository';
import { useReminderHealth } from '@/hooks/use-reminder-health';
import { setupNotifications } from '@/services/notifications';
import { useAppStore } from '@/store/app-store';
import { spacing } from '@/theme';

import { OnboardingFrame } from './onboarding-frame';

/** Asks for notifications after explaining why, and frees RepQuest from battery limits. */
export function NotificationsStep() {
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const { health, fixes } = useReminderHealth();

  const allow = async () => {
    // Android shows the permission dialog only once a channel exists.
    await setupNotifications();
    await fixes.notifications();
  };
  const finish = () => {
    completeOnboarding(db, Date.now());
    // Flipping the guard removes the onboarding screens and lands on Today.
    setOnboarded(true);
  };

  return (
    <OnboardingFrame
      step="notifications"
      title="Let RepQuest nudge you"
      intro="Reminders are the whole trick: they come at your times, stop once your 5 minutes are done, and have a Just 1 set button for hard days."
      nextLabel="Finish"
      onNext={finish}
    >
      <Card style={styles.card}>
        <HealthRow
          title="Notifications"
          ok={health?.notifications ?? null}
          detail="Needed to show reminders."
          fixLabel="Allow"
          onFix={() => void allow()}
        />
        <HealthRow
          title="Battery optimisation"
          ok={health?.batteryFree ?? null}
          detail="Without it, some phones deliver reminders late or not at all."
          fixLabel="Turn off"
          onFix={() => void fixes.battery()}
        />
        <AppText variant="caption" tone="muted">
          Settings › Reminder health checks the rest whenever you want.
        </AppText>
      </Card>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg },
});
