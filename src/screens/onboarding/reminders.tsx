import { ReminderScheduleEditor } from '@/components/reminder-schedule-editor';
import { db } from '@/db/client';
import { completeOnboarding } from '@/db/settings-repository';
import { useAppStore } from '@/store/app-store';

import { OnboardingFrame } from './onboarding-frame';

export function RemindersStep() {
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const finish = () => {
    completeOnboarding(db, Date.now());
    // Flipping the guard removes the onboarding screens and lands on Today.
    setOnboarded(true);
  };
  return (
    <OnboardingFrame
      step="reminders"
      title="Reminders"
      intro="RepQuest reminds you at these times, and stops for the day once your 5 minutes are done."
      nextLabel="Finish"
      onNext={finish}
    >
      <ReminderScheduleEditor />
    </OnboardingFrame>
  );
}
