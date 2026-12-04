import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

type Props = { value: number; height?: number; label: string };

/** Horizontal gauge, 0–1 (the 5-minute gauge, XP to the next level). */
export function ProgressBar({ value, height = 10, label }: Props) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={[styles.track, { height }]}
    >
      <View style={[styles.fill, { width: `${pct}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: colors.surfaceRaised, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.accent, borderRadius: radius.pill },
});
