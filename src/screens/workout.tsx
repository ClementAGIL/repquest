import { router } from 'expo-router';

import { Button } from '@/components/button';
import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';

export function WorkoutScreen() {
  return (
    <Screen title="Workout">
      <ComingSoon feature="Guided workout with timers, beeps and set check boxes" step={4} />
      <Button label="Close" variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
