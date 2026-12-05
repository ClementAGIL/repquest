import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { MuscleTags } from '@/components/muscle-tags';
import { colors, radius, spacing } from '@/theme';

/**
 * Library animations are 180 px wide: shown at a fixed size they are scaled about ×2 on a phone
 * instead of ×5 at full width, which keeps them sharp.
 */
const SIZE = 180;
const COMPACT_SIZE = 140;

type Props = {
  uri: string;
  muscles: readonly string[];
  accessibilityLabel?: string;
  compact?: boolean;
};

/** An exercise animation at a sharp size, with the muscles it works in a column beside it. */
export function ExerciseAnimation({ uri, muscles, accessibilityLabel, compact = false }: Props) {
  const size = compact ? COMPACT_SIZE : SIZE;
  return (
    <View style={styles.row}>
      <Image
        source={uri}
        style={[styles.media, { width: size, height: size }]}
        contentFit="contain"
        accessibilityLabel={accessibilityLabel}
      />
      <View style={styles.muscles}>
        <MuscleTags muscles={muscles} vertical />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  media: { borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  muscles: { flex: 1 },
});
