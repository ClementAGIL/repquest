import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { useToday } from '@/hooks/use-today';
import { spacing } from '@/theme';
import { dayTitle } from '@/utils/program-labels';

import { DayGauge } from './day-gauge';
import { GearList } from './gear-list';
import { ProgramList } from './program-list';
import { ReminderWarning } from './reminder-warning';
import { TodayHeader } from './today-header';
import { WeekAhead } from './week-ahead';

const start = (mode: 'full' | 'minimum' | 'bonus') =>
  router.push({ pathname: '/workout', params: { mode } });

export function TodayScreen() {
  const today = useToday();
  const { program, stats } = today;
  const done = stats.streak.todayDone;
  const empty = program.items.length === 0;

  return (
    <Screen title="Today">
      <TodayHeader stats={stats} />
      <ReminderWarning />
      <DayGauge seconds={stats.todaySeconds} minMinutes={today.minDailyMinutes} done={done} />
      <Card style={styles.card}>
        <AppText variant="heading">{dayTitle(program)}</AppText>
        <AppText tone="muted">
          About {Math.max(1, Math.round(program.estimatedSec / 60))} min
        </AppText>
        {empty ? (
          <AppText tone="muted">
            Nothing to plan: add exercises to your list in the Exercises tab.
          </AppText>
        ) : (
          <ProgramList today={today} />
        )}
      </Card>
      {!empty ? <GearList today={today} /> : null}
      <View style={styles.actions}>
        {done ? (
          <>
            <AppText tone="muted">Day validated. Anything more is a bonus.</AppText>
            <Button label="Bonus session" onPress={() => start('bonus')} disabled={empty} />
          </>
        ) : (
          <>
            <Button label="Go" onPress={() => start('full')} disabled={empty} />
            <Button
              label="Minimum version (1 min)"
              variant="secondary"
              onPress={() => start('minimum')}
            />
          </>
        )}
      </View>
      <WeekAhead days={today.upcoming} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  actions: { gap: spacing.sm },
});
