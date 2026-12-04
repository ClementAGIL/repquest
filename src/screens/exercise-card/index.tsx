import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { useExercise } from '@/hooks/use-exercises';

import { CardActions } from './card-actions';
import { CardInfo } from './card-info';
import { CardMedia } from './card-media';
import { CardSettings } from './card-settings';
import { CardToggles } from './card-toggles';

/** Editable exercise card (F9): media, details, the user's list, edits. */
export function ExerciseCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { exercise, loaded } = useExercise(id);
  // Bumped by "Reset my edits" so the settings form reloads its values.
  const [resets, setResets] = useState(0);

  if (!exercise)
    return (
      <Screen underHeader>
        {loaded ? <AppText tone="muted">This exercise no longer exists.</AppText> : null}
      </Screen>
    );

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: exercise.name }} />
      <CardMedia exercise={exercise} />
      <CardInfo exercise={exercise} />
      <CardToggles exercise={exercise} />
      <CardSettings key={`${exercise.id}-${resets}`} exercise={exercise} />
      <CardActions exercise={exercise} onReset={() => setResets((n) => n + 1)} />
    </Screen>
  );
}
