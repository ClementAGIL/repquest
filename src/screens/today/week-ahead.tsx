import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { weekdayOf } from '@/domain/dates';
import { DAY_TYPE_LABEL, DAY_TYPE_SHORT, type UpcomingDay } from '@/domain/rotation';
import { colors, radius, spacing } from '@/theme';
import { weekdayName } from '@/utils/format';
import { dayDate } from '@/utils/session-labels';

/** Today and the next 6 days of the rotation, as a strip of small day cells. */
export function WeekAhead({ days }: { days: readonly UpcomingDay[] }) {
  return (
    <Card style={styles.card}>
      <SectionHeader title="Next 7 days" hint="If you train every day: a missed day shifts them." />
      <View style={styles.row}>
        {days.map((d, i) => {
          const today = i === 0;
          return (
            <View
              key={d.date}
              style={[styles.day, today && styles.today]}
              accessible
              accessibilityLabel={`${today ? 'Today' : dayDate(d.date)}: ${DAY_TYPE_LABEL[d.dayType]}`}
            >
              <AppText variant="caption" tone="muted">
                {weekdayName(weekdayOf(d.date)).slice(0, 3)}
              </AppText>
              <AppText variant="bodyStrong">{Number(d.date.slice(8))}</AppText>
              <AppText variant="caption" tone={today ? 'accent' : 'default'} numberOfLines={1}>
                {DAY_TYPE_SHORT[d.dayType]}
              </AppText>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.xs },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.surfaceRaised,
  },
  today: { borderColor: colors.accent },
});
