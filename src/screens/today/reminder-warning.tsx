import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { useReminderHealth } from '@/hooks/use-reminder-health';
import { colors, spacing } from '@/theme';

/** Shown when something stops reminders from arriving (permission or exact alarms turned off). */
export function ReminderWarning() {
  const { health } = useReminderHealth();
  if (!health || (health.notifications && health.exactAlarms)) return null;
  return (
    <Card style={styles.card}>
      <AppText variant="bodyStrong">Reminders are off</AppText>
      <AppText tone="muted">
        {health.notifications
          ? 'Exact alarms are blocked: reminders may come late.'
          : 'Notifications are blocked: RepQuest cannot remind you.'}
      </AppText>
      <Button
        label="Fix it"
        variant="secondary"
        onPress={() => router.push('/settings/reminder-health')}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, borderColor: colors.danger, borderWidth: 1 },
});
