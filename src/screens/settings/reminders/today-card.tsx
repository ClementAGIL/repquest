import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { TimeListEditor } from '@/components/time-list-editor';
import { db } from '@/db/client';
import { overridesFrom, setDayTimes } from '@/db/day-override-repository';
import { weekSchedules } from '@/db/reminder-input';
import { toIsoDate, weekdayOf } from '@/domain/dates';
import type { TimeOfDay } from '@/domain/types';
import { spacing } from '@/theme';

function loadToday() {
  const date = toIsoDate(Date.now());
  const own = overridesFrom(db, date).get(date)?.times ?? null;
  const usual = weekSchedules(db)[weekdayOf(date)].times;
  return { date, times: own ?? usual, changed: own !== null };
}

/** F7: different reminder times for today only (tomorrow goes back to the usual ones). */
export function TodayCard() {
  const [today, setToday] = useState(loadToday);

  const save = (times: TimeOfDay[] | null) => {
    setDayTimes(db, today.date, times);
    setToday(loadToday());
  };

  return (
    <Card style={styles.card}>
      <SectionHeader
        title="Today only"
        hint={
          today.changed ? 'Changed for today.' : 'Your usual times. Change them for today only.'
        }
      />
      <TimeListEditor label="Today's reminder" times={today.times} onChange={save} />
      {today.changed ? (
        <Button label="Back to the usual times" variant="secondary" onPress={() => save(null)} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
