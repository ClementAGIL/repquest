import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { spacing } from '@/theme';

/** Before a test set: why it exists and what to do, with a load to start from. */
export function CalibrationIntro({ suggestedLoad }: { suggestedLoad: string | null }) {
  return (
    <Card style={styles.card}>
      <SectionHeader
        title="Test set: finding your weight"
        hint="First time with this exercise, so RepQuest does not know your load yet. This set measures it."
      />
      <AppText>
        1. Take a weight you think you can lift about 10 times
        {suggestedLoad ? ` (to start: ${suggestedLoad})` : ''}.
      </AppText>
      <AppText>
        2. Do as many clean reps as you can. Stop when 1 or 2 more would be a struggle.
      </AppText>
      <AppText>
        3. Enter the weight and your reps. The next sets get the right load, shown during the rest.
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
});
