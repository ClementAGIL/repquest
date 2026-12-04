import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { TimePickerDialog } from '@/components/time-picker-dialog';
import type { TimeOfDay } from '@/domain/types';
import { colors, minTouchTarget, radius, spacing } from '@/theme';

type Props = {
  time: TimeOfDay;
  /** Spoken name, e.g. "Office reminder" or "Monday session time". */
  label: string;
  onChange: (time: TimeOfDay) => void;
  /** Shows a remove button when given. */
  onRemove?: () => void;
};

/** A time as a pill: tap to change it with the native time dialog. */
export function TimeChip({ time, label, onChange, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.pill}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${time}. Change`}
        onPress={() => setOpen(true)}
        style={styles.time}
      >
        <AppText variant="bodyStrong">{time}</AppText>
      </Pressable>
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${label} ${time}`}
          onPress={onRemove}
          style={styles.remove}
        >
          <AppText tone="muted">✕</AppText>
        </Pressable>
      ) : null}
      {open ? (
        <TimePickerDialog time={time} onPick={onChange} onClose={() => setOpen(false)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: minTouchTarget,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
  },
  time: { minHeight: minTouchTarget, justifyContent: 'center', paddingHorizontal: spacing.lg },
  remove: {
    width: minTouchTarget - 8,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.sm,
  },
});
