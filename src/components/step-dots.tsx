import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type Props = { count: number; current: number };

/** Progress of a multi-step flow (onboarding). */
export function StepDots({ count, current }: Props) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`Step ${current + 1} of ${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i <= current ? styles.done : styles.todo]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  dot: { flex: 1, height: 4, borderRadius: radius.pill },
  done: { backgroundColor: colors.accent },
  todo: { backgroundColor: colors.surfaceRaised },
});
