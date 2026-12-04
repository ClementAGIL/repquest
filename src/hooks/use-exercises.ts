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

/** One exercise by id, live; undefined while loading or when it does not exist. */
export function useExercise(id: string): ExerciseView | undefined {
  const { data } = useLiveQuery(exerciseByIdQuery(db, id), [id]);
  return useMemo(() => {
    const row = data[0];
    return row ? mergeExercise(row.exercise, row.override) : undefined;
  }, [data]);
}
