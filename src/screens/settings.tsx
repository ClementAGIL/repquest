import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';

export function SettingsScreen() {
  return (
    <Screen title="Settings">
      <ComingSoon feature="Reminders, equipment, plates, library import and backup" step={6} />
    </Screen>
  );
}
