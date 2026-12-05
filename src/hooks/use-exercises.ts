import { useMemo } from 'react';

import { db } from '@/db/client';
import { exerciseByIdQuery, exerciseListQuery } from '@/db/exercise-repository';
import { mergeExercise, type ExerciseView } from '@/db/exercise-view';
import { useLiveQuery } from '@/hooks/use-live-query';
import { sameRecord } from '@/utils/same-record';

type Row = ReturnType<ReturnType<typeof exerciseListQuery>['all']>[number];

/**
 * Last view built per exercise, with the row it came from. A refresh keeps the previous object
 * when its row did not change, so only the rows that changed re-render (the list has ~900).
 */
const views = new Map<string, { row: Row; view: ExerciseView }>();

function viewOf(row: Row): ExerciseView {
  const known = views.get(row.exercise.id);
  if (
    known &&
    sameRecord(known.row.exercise, row.exercise) &&
    sameRecord(known.row.override, row.override)
  ) {
    return known.view;
  }
  const view = mergeExercise(row.exercise, row.override);
  views.set(row.exercise.id, { row, view });
  return view;
}

/** Every exercise (with the user's edits), live: refreshes when the tables change. */
export function useExerciseList(): ExerciseView[] {
  const { data } = useLiveQuery(exerciseListQuery(db));
  return useMemo(() => data.map(viewOf), [data]);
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
