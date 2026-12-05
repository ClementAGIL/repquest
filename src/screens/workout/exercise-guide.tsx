import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ExerciseAnimation } from '@/components/exercise-animation';
import { MuscleTags } from '@/components/muscle-tags';
import type { ExerciseView } from '@/db/exercise-view';
import { minTouchTarget, spacing } from '@/theme';

type Props = {
  exercise: ExerciseView | undefined;
  /** During a set: the animation only, smaller. */
  compact: boolean;
};

/** How to do the exercise: its animation or photo, the key cue and the steps on demand. */
export function ExerciseGuide({ exercise, compact }: Props) {
  const [open, setOpen] = useState(false);
  if (!exercise) return null;
  const media = exercise.mediaUri ?? exercise.imageUri;
  const steps = exercise.instructions;
  return (
    <View style={styles.guide}>
      {media ? (
        <ExerciseAnimation
          uri={media}
          muscles={exercise.muscles}
          compact={compact}
          accessibilityLabel={`How to do ${exercise.name}`}
        />
      ) : (
        <MuscleTags muscles={exercise.muscles} />
      )}
      {!compact && exercise.cue ? <AppText tone="muted">{exercise.cue}</AppText> : null}
      {!compact && steps.length > 0 ? (
        <>
          <Pressable
            onPress={() => setOpen((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            style={styles.toggle}
          >
            <AppText variant="bodyStrong" tone="accent">
              {open ? 'Hide the steps' : `How to do it (${steps.length} steps)`}
            </AppText>
          </Pressable>
          {open
            ? steps.map((line, i) => (
                <AppText key={i} variant="caption">
                  {i + 1}. {line}
                </AppText>
              ))
            : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  guide: { gap: spacing.sm },
  toggle: { minHeight: minTouchTarget, justifyContent: 'center' },
});
