import { router } from 'expo-router';

import { Button } from '@/components/button';
import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';

export function TodayScreen() {
  return (
    <Screen title="Today">
      <ComingSoon feature="Streak, level and today's session in blocks" step={4} />
      <Button label="Go" onPress={() => router.push('/workout')} />
    </Screen>
  );
}
