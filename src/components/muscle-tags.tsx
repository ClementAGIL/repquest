import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, radius, spacing } from '@/theme';
import { muscleTags } from '@/utils/exercise-labels';

/** The muscles an exercise works, as tags; the first (the target muscle) is highlighted. */
type Props = {
  muscles: readonly string[];
  /** One tag per line (beside an animation). */
  vertical?: boolean;
};

export function MuscleTags({ muscles, vertical = false }: Props) {
  const tags = muscleTags(muscles);
  if (tags.length === 0) return null;
  return (
    <View
      style={[styles.row, vertical && styles.column]}
      accessible
      accessibilityLabel={`Muscles worked: ${tags.join(', ')}`}
    >
      {tags.map((tag, i) => (
        <View key={tag} style={[styles.tag, i === 0 && styles.target]}>
          <AppText variant="caption" tone={i === 0 ? 'accent' : 'default'}>
            {tag}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  column: { flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'flex-start' },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  target: { borderColor: colors.accent },
});
