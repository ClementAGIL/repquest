import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';

export function ExercisesScreen() {
  return (
    <Screen title="Exercises">
      <ComingSoon feature="Your exercise list and editable exercise cards" step={3} />
    </Screen>
  );
}
