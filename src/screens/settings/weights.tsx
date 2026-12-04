import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { WeightsEditor } from '@/components/weights-editor';

export function WeightsSettings() {
  return (
    <Screen underHeader>
      <WeightsEditor />
      <AppText variant="caption" tone="muted">
        Only owned equipment is listed; tick it in Equipment first.
      </AppText>
    </Screen>
  );
}
