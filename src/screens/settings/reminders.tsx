import { ReminderScheduleEditor } from '@/components/reminder-schedule-editor';
import { Screen } from '@/components/screen';

export function ReminderSettings() {
  return (
    <Screen underHeader>
      <ReminderScheduleEditor />
    </Screen>
  );
}
