import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import {
  reminderProfilesQuery,
  saveProfileTimes,
  weekScheduleQuery,
} from '@/db/reminder-repository';
import { formatTimeList, parseTimeList } from '@/domain/time-list';
import { spacing } from '@/theme';
import { WEEKDAYS_MONDAY_FIRST } from '@/utils/format';

import { DayRow } from './day-row';

/** Reminder times per profile, and for each weekday its profile and usual session time (F7). */
export function ReminderScheduleEditor() {
  const [profiles] = useState(() => reminderProfilesQuery(db).all());
  const [week] = useState(() => weekScheduleQuery(db).all());
  const options = profiles.map((p) => ({ value: p.id, label: p.name }));

  return (
    <View style={styles.list}>
      <Card style={styles.card}>
        <SectionHeader title="Reminder times" hint="One set of times per kind of day." />
        {profiles.map((p) => (
          <CommitField
            key={p.id}
            label={p.name}
            initialText={formatTimeList(p.times)}
            keyboardType="numbers-and-punctuation"
            parse={parseTimeList}
            onCommit={(times) => saveProfileTimes(db, p.id, times)}
            errorMessage="Times like 08:00, 12:30 (8 at most)."
          />
        ))}
      </Card>
      <Card style={styles.card}>
        <SectionHeader
          title="Your week"
          hint="The kind of each day, and when you usually train (right after work is a good start)."
        />
        {WEEKDAYS_MONDAY_FIRST.map((weekday) => {
          const row = week.find((w) => w.weekday === weekday);
          return row ? <DayRow key={weekday} row={row} options={options} /> : null;
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.lg },
  card: { gap: spacing.md },
});
