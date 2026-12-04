import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { exerciseByIdQuery, exerciseListQuery } from '@/db/exercise-repository';
import { mergeExercise, type ExerciseView } from '@/db/exercise-view';

/** Every exercise (with the user's edits), live: refreshes when the tables change. */
export function useExerciseList(): ExerciseView[] {
  const { data } = useLiveQuery(exerciseListQuery(db));
  return useMemo(() => data.map((r) => mergeExercise(r.exercise, r.override)), [data]);
}

/** One exercise by id, live. `loaded` tells "not found" apart from "still loading". */
export function useExercise(id: string): { exercise: ExerciseView | undefined; loaded: boolean } {
  const { data, updatedAt } = useLiveQuery(exerciseByIdQuery(db, id), [id]);
  const exercise = useMemo(() => {
    const row = data[0];
    return row ? mergeExercise(row.exercise, row.override) : undefined;
  }, [data]);
  return { exercise, loaded: updatedAt !== undefined };
}
