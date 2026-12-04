import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { spacing } from '@/theme';
import { formatDuration } from '@/utils/format';

type Props = { seconds: number; minMinutes: number; done: boolean };

/** The daily minimum: fills during sessions; full = day validated. */
export function DayGauge({ seconds, minMinutes, done }: Props) {
  const goal = minMinutes * 60;
  return (
    <Card style={styles.card}>
      <AppText variant="bodyStrong">
        {done
          ? `Day validated · ${formatDuration(seconds)} today`
          : `${formatDuration(seconds)} / ${minMinutes}:00 to validate the day`}
      </AppText>
      <ProgressBar value={done ? 1 : seconds / goal} label="Daily minimum" />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
});
