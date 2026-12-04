import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { TimeChip } from '@/components/time-chip';
import { TimePickerDialog } from '@/components/time-picker-dialog';
import { addTime, MAX_TIMES_PER_DAY, removeTime, replaceTime } from '@/domain/time-list';
import type { TimeOfDay } from '@/domain/types';
import { spacing } from '@/theme';

type Props = { label: string; times: readonly TimeOfDay[]; onChange: (times: TimeOfDay[]) => void };

/** Several times of day: change, remove (at least one stays) or add one. */
export function TimeListEditor({ label, times, onChange }: Props) {
  const [adding, setAdding] = useState(false);
  return (
    <View style={styles.row}>
      {times.map((t) => (
        <TimeChip
          key={t}
          time={t}
          label={label}
          onChange={(next) => onChange(replaceTime(times, t, next))}
          onRemove={times.length > 1 ? () => onChange(removeTime(times, t)) : undefined}
        />
      ))}
      {times.length < MAX_TIMES_PER_DAY ? (
        <Chip label="+ Add" selected={false} onPress={() => setAdding(true)} />
      ) : null}
      {adding ? (
        <TimePickerDialog
          time="12:00"
          onPick={(t) => onChange(addTime(times, t))}
          onClose={() => setAdding(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
});
