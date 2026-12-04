import { Platform, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { HealthRow } from '@/components/health-row';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { useReminderHealth } from '@/hooks/use-reminder-health';
import { sendTestNotification } from '@/services/notifications';
import { spacing } from '@/theme';
import { phoneGuide } from '@/utils/phone-guide';

const BRAND = String((Platform.constants as { Brand?: string }).Brand ?? '');

const dateTime = (at: number) =>
  new Date(at).toLocaleString(undefined, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

/** F7: everything that can stop reminders from arriving, with a fix for each red light. */
export function ReminderHealthScreen() {
  const { health, fixes } = useReminderHealth();
  if (!health) return null;
  return (
    <Screen underHeader>
      <Card style={styles.card}>
        <HealthRow
          title="Notifications"
          ok={health.notifications}
          detail={health.notifications ? 'Allowed.' : 'Blocked: no reminder can be shown.'}
          onFix={() => void fixes.notifications()}
        />
        <HealthRow
          title="Exact alarms"
          ok={health.exactAlarms}
          detail={health.exactAlarms ? 'Reminders ring on time.' : 'Reminders may come late.'}
          onFix={() => void fixes.exactAlarms()}
        />
        <HealthRow
          title="Battery optimisation"
          ok={health.batteryFree}
          detail={
            health.batteryFree ? 'RepQuest is not restricted.' : 'The phone may delay reminders.'
          }
          onFix={() => void fixes.battery()}
        />
        <HealthRow
          title="Pause app if unused"
          ok={null}
          detail="Turn it off in App info so reminders keep coming if you skip the app for weeks."
          fixLabel="Open"
          onFix={() => void fixes.appInfo()}
        />
        <HealthRow
          title="Next reminder"
          ok={health.nextReminderAt !== null}
          detail={
            health.nextReminderAt !== null
              ? `${dateTime(health.nextReminderAt)} · ${health.scheduled} scheduled`
              : 'Nothing scheduled.'
          }
        />
        <Button label="Send test notification" onPress={() => void sendTestNotification()} />
        <AppText variant="caption" tone="muted">
          It arrives in 5 seconds: lock the phone to see it like a real reminder.
        </AppText>
      </Card>
      <Card style={styles.card}>
        <SectionHeader title={BRAND ? `On your ${BRAND} phone` : 'On your phone'} />
        {phoneGuide(BRAND).map((line) => (
          <AppText key={line}>• {line}</AppText>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg },
});
