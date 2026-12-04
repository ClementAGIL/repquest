import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';

export function ProgressScreen() {
  return (
    <Screen title="Progress">
      <ComingSoon feature="Calendar, stats, badges and measurements" step={6} />
    </Screen>
  );
}
