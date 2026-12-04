import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { db } from '@/db/client';
import { deleteCustomExercise, saveOverride } from '@/db/exercise-repository';
import type { ExerciseView } from '@/db/exercise-view';
import { deleteMedia } from '@/services/exercise-media';
import { spacing } from '@/theme';

/** Edits that keep the list / favourite / media flags but restore the library values. */
const RESET = {
  name: null,
  cue: null,
  repMin: null,
  repMax: null,
  endMode: null,
  tempoSecPerRep: null,
};

type Props = { exercise: ExerciseView; onReset: () => void };

export function CardActions({ exercise, onReset }: Props) {
  const custom = exercise.source === 'custom';

  const reset = () =>
    Alert.alert('Reset my edits?', 'Name, cue, reps and end mode go back to the library values.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        onPress: () => {
          saveOverride(db, exercise.id, RESET);
          onReset();
        },
      },
    ]);

  const remove = () =>
    Alert.alert('Delete this exercise?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (!deleteCustomExercise(db, exercise.id)) {
            Alert.alert(
              'Kept',
              'This exercise has sessions in your history; it cannot be deleted.',
            );
            return;
          }
          deleteMedia(exercise.imageUri);
          deleteMedia(exercise.videoUri);
          router.back();
        },
      },
    ]);

  return (
    <View style={styles.actions}>
      {custom ? (
        <Button label="Delete exercise" variant="secondary" onPress={remove} />
      ) : (
        <Button label="Reset my edits" variant="secondary" onPress={reset} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm, paddingBottom: spacing.xl },
});
