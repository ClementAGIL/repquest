import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import type { TodayStats } from '@/db/stats-repository';
import { spacing } from '@/theme';

/** Streak, record, level and the state of the day. */
export function TodayHeader({ stats }: { stats: TodayStats }) {
  const { streak, level } = stats;
  const state = streak.todayDone ? 'Validated' : streak.critical ? 'Critical day' : 'To do';
  return (
    <View style={styles.row}>
      <Stat
        value={`${streak.current}`}
        label={streak.current === 1 ? 'day streak' : 'days streak'}
      />
      <Stat value={`${streak.best}`} label="record" />
      <Card style={styles.level}>
        <AppText variant="heading">Level {level.level}</AppText>
        <ProgressBar
          value={level.intoLevel / level.levelSpan}
          height={6}
          label={`${level.intoLevel} of ${level.levelSpan} XP to level ${level.level + 1}`}
        />
        <AppText variant="caption" tone={streak.critical ? 'accent' : 'muted'}>
          {state}
        </AppText>
      </Card>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card style={styles.stat}>
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center' },
  level: { flex: 2, justifyContent: 'center' },
});
