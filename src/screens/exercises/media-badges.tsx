import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import type { ExerciseView } from '@/db/exercise-view';
import { hasImage, hasVideo } from '@/domain/exercise-filter';
import { colors, spacing } from '@/theme';

const SIZE = 18;

/** Small icons after a row: favourite, has an image (animation or photo), has a video. */
export function MediaBadges({ exercise }: { exercise: ExerciseView }) {
  const image = hasImage(exercise);
  const video = hasVideo(exercise);
  if (!exercise.favorite && !image && !video) return null;
  const label = [
    exercise.favorite && 'favourite',
    image && 'has an image',
    video && 'has a video',
  ].filter(Boolean);
  return (
    <View style={styles.row} accessible accessibilityLabel={label.join(', ')}>
      {exercise.favorite ? (
        <SymbolView
          name={{ ios: 'star.fill', android: 'star' }}
          size={SIZE}
          tintColor={colors.accent}
        />
      ) : null}
      {image ? (
        <SymbolView
          name={{ ios: 'photo', android: 'image' }}
          size={SIZE}
          tintColor={colors.textMuted}
        />
      ) : null}
      {video ? (
        <SymbolView
          name={{ ios: 'video', android: 'videocam' }}
          size={SIZE}
          tintColor={colors.textMuted}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
});
