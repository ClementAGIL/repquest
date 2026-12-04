import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { chartColors, colors, radius, spacing } from '@/theme';

export type BarDatum = { key: string; label: string; value: number; description: string };

type Props = { data: readonly BarDatum[]; height?: number };

/**
 * One series of vertical bars (rounded data end on top, 2 px gaps). Tap a bar to read it; the
 * latest bar is selected by default. Values are spoken through accessibility labels.
 */
export function BarChart({ data, height = 120 }: Props) {
  const [selected, setSelected] = useState(data.length - 1);
  const max = Math.max(1, ...data.map((d) => d.value));
  const current = data[selected];
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{current?.description ?? ''}</AppText>
      <View style={[styles.plot, { height }]}>
        {data.map((d, i) => (
          <Pressable
            key={d.key}
            style={styles.slot}
            onPress={() => setSelected(i)}
            accessibilityRole="button"
            accessibilityLabel={d.description}
            accessibilityState={{ selected: i === selected }}
          >
            <View
              style={[
                styles.bar,
                {
                  height: d.value > 0 ? Math.max(4, (d.value / max) * height) : 0,
                  opacity: i === selected ? 1 : 0.6,
                },
              ]}
            />
          </Pressable>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d) => (
          <AppText key={d.key} variant="caption" tone="muted" style={styles.label}>
            {d.label}
          </AppText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  plot: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xxs,
    borderBottomWidth: 1,
    borderColor: chartColors.grid,
  },
  slot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: {
    backgroundColor: chartColors.series,
    borderTopLeftRadius: radius.sm / 2,
    borderTopRightRadius: radius.sm / 2,
  },
  labels: { flexDirection: 'row', gap: spacing.xxs },
  label: { flex: 1, textAlign: 'center', color: colors.textMuted },
});
