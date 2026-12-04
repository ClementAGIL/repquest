import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ChipGroup } from '@/components/chip-group';
import { CommitField } from '@/components/commit-field';
import { db } from '@/db/client';
import { setDaySchedule, type WeekScheduleRow } from '@/db/reminder-repository';
import { normaliseTime } from '@/domain/time-list';
import { colors, spacing } from '@/theme';
import { weekdayName } from '@/utils/format';

type Props = { row: WeekScheduleRow; options: { value: string; label: string }[] };

export function DayRow({ row, options }: Props) {
  const [profileId, setProfileId] = useState(row.profileId);
  const name = weekdayName(row.weekday);
  const choose = (id: string) => {
    setProfileId(id);
    setDaySchedule(db, row.weekday, { profileId: id });
  };
  return (
    <View style={styles.day}>
      <AppText variant="bodyStrong">{name}</AppText>
      <ChipGroup options={options} value={profileId} onChange={choose} />
      <CommitField
        label={`${name} session time`}
        initialText={row.sessionTime ?? ''}
        placeholder="e.g. 18:30"
        keyboardType="numbers-and-punctuation"
        parse={normaliseTime}
        onCommit={(sessionTime) => setDaySchedule(db, row.weekday, { sessionTime })}
        errorMessage="A time like 18:30."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  day: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
