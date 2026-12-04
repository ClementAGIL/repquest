import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { CalendarDay, DayStatus } from '@/domain/calendar';
import { chartColors, colors, radius, spacing } from '@/theme';
import { shortDate } from '@/utils/format';

const STATUS: Record<DayStatus, { label: string; fill: string; ring?: string }> = {
  full: { label: 'Validated', fill: chartColors.full },
  minimum: { label: 'Minimum version', fill: chartColors.minimum },
  joker: { label: 'Joker (streak kept)', fill: chartColors.joker },
  missed: { label: 'Missed', fill: chartColors.missed },
  today: { label: 'Today, to do', fill: 'transparent', ring: colors.accent },
  future: { label: 'Coming', fill: 'transparent', ring: colors.border },
  empty: { label: 'Before your first session', fill: 'transparent', ring: colors.border },
};
const LEGEND: DayStatus[] = ['full', 'minimum', 'joker', 'missed'];

/** F6: 12 weeks, one column per week (Monday on top), tap a day to read it. */
export function CalendarGrid({ weeks }: { weeks: CalendarDay[][] }) {
  const [picked, setPicked] = useState<CalendarDay | null>(null);
  const describe = (d: CalendarDay) => `${shortDate(d.date)}: ${STATUS[d.status].label}`;
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{picked ? describe(picked) : 'Tap a day to see it.'}</AppText>
      <View style={styles.grid}>
        {weeks.map((week) => (
          <View key={week[0]!.date} style={styles.column}>
            {week.map((d) => (
              <Pressable
                key={d.date}
                onPress={() => setPicked(d)}
                accessibilityRole="button"
                accessibilityLabel={describe(d)}
                hitSlop={2}
                style={[
                  styles.cell,
                  { backgroundColor: STATUS[d.status].fill },
                  STATUS[d.status].ring
                    ? { borderWidth: 1, borderColor: STATUS[d.status].ring }
                    : null,
                  picked?.date === d.date ? styles.picked : null,
                ]}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        {LEGEND.map((s) => (
          <View key={s} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: STATUS[s].fill }]} />
            <AppText variant="caption" tone="muted">
              {STATUS[s].label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  grid: { flexDirection: 'row', gap: spacing.xxs },
  column: { flex: 1, gap: spacing.xxs },
  cell: { aspectRatio: 1, borderRadius: radius.sm / 2 },
  picked: { borderWidth: 2, borderColor: colors.text },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: 12, height: 12, borderRadius: 3 },
});
