import { router } from 'expo-router';

import { ReminderScheduleEditor } from '@/components/reminder-schedule-editor';

import { OnboardingFrame } from './onboarding-frame';
import { stepHref } from './steps';

export function RemindersStep() {
  return (
    <OnboardingFrame
      step="reminders"
      title="Reminders"
      intro="RepQuest reminds you at these times, and stops for the day once your 5 minutes are done."
      onNext={() => router.push(stepHref('notifications'))}
    >
      <ReminderScheduleEditor />
    </OnboardingFrame>
  );
}
