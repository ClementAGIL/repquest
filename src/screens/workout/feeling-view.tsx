import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { Feeling } from '@/domain/types';
import { spacing } from '@/theme';
import { FEELING_LABELS } from '@/utils/session-labels';

const FEELINGS = ([1, 2, 3, 4, 5] as const).map((value) => ({
  value,
  label: `${value} · ${FEELING_LABELS[value]}`,
}));

type Props = { exerciseName: string; onPick: (f: Feeling) => void };

/** R5: the 1–5 feeling after each exercise drives its progression. */
export function FeelingView({ exerciseName, onPick }: Props) {
  return (
    <View style={styles.view}>
      <AppText variant="title" accessibilityRole="header">
        How was it?
      </AppText>
      <AppText tone="muted">{exerciseName}</AppText>
      {FEELINGS.map((f) => (
        <Button
          key={f.value}
          label={f.label}
          variant={f.value === 3 ? 'primary' : 'secondary'}
          onPress={() => onPick(f.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  view: { gap: spacing.md },
});
