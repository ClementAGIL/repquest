import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { Feeling } from '@/domain/types';
import { spacing } from '@/theme';

const FEELINGS: { value: Feeling; label: string }[] = [
  { value: 1, label: '1 · Too easy' },
  { value: 2, label: '2 · Easy' },
  { value: 3, label: '3 · Just right' },
  { value: 4, label: '4 · Hard' },
  { value: 5, label: '5 · Too hard' },
];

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
