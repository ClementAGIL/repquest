import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { BarChart } from '@/components/bar-chart';
import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { spacing } from '@/theme';
import { shortDate } from '@/utils/format';

import { BadgeList } from './badge-list';
import { CalendarGrid } from './calendar-grid';
import { RecentSessions } from './recent-sessions';
import { StatGrid } from './stat-grid';
import { useProgress } from './use-progress';

/** F6: streaks, calendar, weekly minutes, level and badges, then per-exercise history. */
export function ProgressScreen() {
  const { overview, sessions, exercises } = useProgress();
  const { level } = overview;
  const weeks = overview.weeks.map((w) => ({
    key: w.weekStart,
    label: shortDate(w.weekStart).split(' ')[0]!,
    value: w.minutes,
    description: `Week of ${shortDate(w.weekStart)}: ${w.minutes} min`,
  }));

  return (
    <Screen title="Progress">
      <StatGrid overview={overview} />
      <Card style={styles.card}>
        <SectionHeader title="Last 12 weeks" />
        <CalendarGrid weeks={overview.calendar} />
      </Card>
      <RecentSessions sessions={sessions} />
      <Card style={styles.card}>
        <SectionHeader title="Minutes per week" />
        <BarChart data={weeks} />
      </Card>
      <Card style={styles.card}>
        <SectionHeader title={`Level ${level.level}`} hint={`${overview.totalXp} XP in total`} />
        <ProgressBar
          value={level.intoLevel / level.levelSpan}
          label={`${level.intoLevel} of ${level.levelSpan} XP to level ${level.level + 1}`}
        />
        <AppText variant="caption" tone="muted">
          {level.levelSpan - level.intoLevel} XP to level {level.level + 1}
        </AppText>
        <BadgeList badges={overview.badges} />
      </Card>
      <Card>
        <ListRow
          title="Measurements"
          subtitle="Waist, hips, chest, arm, thigh"
          onPress={() => router.push('/progress/measurements')}
        />
      </Card>
      <Card style={styles.card}>
        <SectionHeader title="Exercises" hint="Loads, reps and records per exercise." />
        {exercises.length === 0 ? (
          <AppText tone="muted">Your first session will show up here.</AppText>
        ) : (
          exercises.map((e) => (
            <ListRow
              key={e.id}
              title={e.name}
              subtitle={`${e.sessions} session${e.sessions > 1 ? 's' : ''} · last ${shortDate(e.lastDate)}`}
              onPress={() =>
                router.push({ pathname: '/progress/exercise/[id]', params: { id: e.id } })
              }
            />
          ))
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
