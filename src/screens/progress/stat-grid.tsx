import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import type { ProgressOverview } from '@/db/progress-repository';
import { spacing } from '@/theme';

/** Current and best streak, sessions, minutes. */
export function StatGrid({ overview }: { overview: ProgressOverview }) {
  const stats = [
    { value: overview.streak.current, label: 'day streak' },
    { value: overview.streak.best, label: 'best streak' },
    { value: overview.totalSessions, label: 'sessions' },
    { value: overview.totalMinutes, label: 'minutes' },
  ];
  return (
    <View style={styles.grid}>
      {stats.map((s) => (
        <Card key={s.label} style={styles.stat}>
          <AppText variant="title">{s.value}</AppText>
          <AppText variant="caption" tone="muted">
            {s.label}
          </AppText>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stat: { flexGrow: 1, flexBasis: '45%', alignItems: 'center', gap: spacing.xxs },
});
