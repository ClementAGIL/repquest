import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Badge } from '@/domain/badges';
import { colors, radius, spacing } from '@/theme';

/** Milestone badges: unlocked ones in colour first, the others dimmed with what they need. */
export function BadgeList({ badges }: { badges: Badge[] }) {
  return (
    <View style={styles.grid}>
      {badges.map((b) => (
        <View
          key={b.id}
          style={[styles.badge, !b.unlocked && styles.locked]}
          accessible
          accessibilityLabel={`${b.title}, ${b.unlocked ? 'unlocked' : 'locked'}: ${b.description}`}
        >
          <AppText variant="bodyStrong" tone={b.unlocked ? 'accent' : 'muted'}>
            {b.unlocked ? '★ ' : '☆ '}
            {b.title}
          </AppText>
          <AppText variant="caption" tone="muted">
            {b.description}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badge: {
    width: '48%',
    padding: spacing.md,
    gap: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  locked: { opacity: 0.55 },
});
