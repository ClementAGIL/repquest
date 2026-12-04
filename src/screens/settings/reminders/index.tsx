import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { ReminderScheduleEditor } from '@/components/reminder-schedule-editor';
import { Screen } from '@/components/screen';
import { rescheduleReminders } from '@/services/notifications';

import { TodayCard } from './today-card';

export function ReminderSettings() {
  // Leaving the page applies every change at once.
  useFocusEffect(useCallback(() => () => void rescheduleReminders(), []));
  return (
    <Screen underHeader>
      <TodayCard />
      <ReminderScheduleEditor />
    </Screen>
  );
}
