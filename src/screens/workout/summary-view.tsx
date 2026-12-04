import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import type { SessionSummary } from '@/db/session-repository';
import { spacing } from '@/theme';
import { formatDuration } from '@/utils/format';

type Props = { summary: SessionSummary; onClose: () => void };

export function SummaryView({ summary, onClose }: Props) {
  return (
    <View style={styles.view}>
      <AppText variant="hero" accessibilityRole="header">
        {summary.validated ? 'Day validated!' : 'Session saved'}
      </AppText>
      <Card style={styles.card}>
        <Line label="Effective time" value={formatDuration(summary.effectiveSeconds)} />
        <Line label="XP earned" value={`+${summary.xp}`} />
        <Line label="Streak" value={`${summary.streak} day${summary.streak === 1 ? '' : 's'}`} />
      </Card>
      {summary.validated ? null : (
        <AppText tone="muted">Under 5 minutes: the day is not validated yet.</AppText>
      )}
      {summary.messages.length > 0 ? (
        <Card style={styles.card}>
          <AppText variant="bodyStrong">Next time</AppText>
          {summary.messages.map((m) => (
            <AppText key={m} tone="muted">
              {m}
            </AppText>
          ))}
        </Card>
      ) : null}
      <Button label="Close" onPress={onClose} />
    </View>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <AppText tone="muted">{label}</AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  view: { gap: spacing.lg },
  card: { gap: spacing.sm },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
});
