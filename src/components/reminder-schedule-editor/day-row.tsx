import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ChipGroup } from '@/components/chip-group';
import { TimeChip } from '@/components/time-chip';
import { db } from '@/db/client';
import { setDaySchedule, type WeekScheduleRow } from '@/db/reminder-repository';
import { colors, spacing } from '@/theme';
import { weekdayName } from '@/utils/format';

type Props = { row: WeekScheduleRow; options: { value: string; label: string }[] };

const DEFAULT_SESSION_TIME = '18:30';

export function DayRow({ row, options }: Props) {
  const [profileId, setProfileId] = useState(row.profileId);
  const [sessionTime, setSessionTime] = useState(row.sessionTime ?? DEFAULT_SESSION_TIME);
  const name = weekdayName(row.weekday);

  const choose = (id: string) => {
    setProfileId(id);
    setDaySchedule(db, row.weekday, { profileId: id });
  };
  const changeTime = (time: string) => {
    setSessionTime(time);
    setDaySchedule(db, row.weekday, { sessionTime: time });
  };

  return (
    <View style={styles.day}>
      <View style={styles.header}>
        <AppText variant="bodyStrong" style={styles.name}>
          {name}
        </AppText>
        <AppText variant="caption" tone="muted">
          Session
        </AppText>
        <TimeChip time={sessionTime} label={`${name} session time`} onChange={changeTime} />
      </View>
      <ChipGroup options={options} value={profileId} onChange={choose} />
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
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1 },
});
