import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { TimeListEditor } from '@/components/time-list-editor';
import { db } from '@/db/client';
import {
  reminderProfilesQuery,
  saveProfileTimes,
  weekScheduleQuery,
} from '@/db/reminder-repository';
import type { TimeOfDay } from '@/domain/types';
import { spacing } from '@/theme';
import { WEEKDAYS_MONDAY_FIRST } from '@/utils/format';

import { DayRow } from './day-row';

/** Reminder times per profile, and for each weekday its profile and usual session time (F7). */
export function ReminderScheduleEditor() {
  const [profiles, setProfiles] = useState(() => reminderProfilesQuery(db).all());
  const [week] = useState(() => weekScheduleQuery(db).all());
  const options = profiles.map((p) => ({ value: p.id, label: p.name }));

  const setTimes = (id: string, times: TimeOfDay[]) => {
    saveProfileTimes(db, id, times);
    setProfiles((all) => all.map((p) => (p.id === id ? { ...p, times } : p)));
  };

  return (
    <View style={styles.list}>
      <Card style={styles.card}>
        <SectionHeader
          title="Reminder times"
          hint="One set of times per kind of day. Tap a time to change it."
        />
        {profiles.map((p) => (
          <View key={p.id} style={styles.profile}>
            <AppText variant="label" tone="muted">
              {p.name}
            </AppText>
            <TimeListEditor
              label={`${p.name} reminder`}
              times={p.times}
              onChange={(times) => setTimes(p.id, times)}
            />
          </View>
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
  profile: { gap: spacing.xs },
});
