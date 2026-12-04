import { DateTimePicker } from '@expo/ui/community/datetime-picker';

import { dateAtTime, timeOfDate } from '@/domain/time-list';
import type { TimeOfDay } from '@/domain/types';
import { colors } from '@/theme';

type Props = {
  /** Initial time shown by the dialog. */
  time: TimeOfDay;
  onPick: (time: TimeOfDay) => void;
  onClose: () => void;
};

/** Native Material time dialog (24 h). Opens when mounted; the caller unmounts it on close. */
export function TimePickerDialog({ time, onPick, onClose }: Props) {
  return (
    <DateTimePicker
      mode="time"
      presentation="dialog"
      is24Hour
      themeVariant="dark"
      accentColor={colors.accent}
      value={dateAtTime(time, new Date())}
      onValueChange={(_, date) => {
        onClose();
        onPick(timeOfDate(date));
      }}
      onDismiss={onClose}
    />
  );
}
