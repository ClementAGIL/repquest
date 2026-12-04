import { useState } from 'react';

import { db } from '@/db/client';
import { emptyKgLookup, platesQuery } from '@/db/equipment-repository';
import { exerciseViews } from '@/db/program-repository';
import type { WorkoutStep } from '@/domain/workout-plan';
import { loadText } from '@/utils/program-labels';

/** Exercise definitions and the load / plates label of a step (read once per workout). */
export function useWorkoutContext() {
  const [ctx] = useState(() => {
    const defs = exerciseViews(db);
    const emptyKgOf = emptyKgLookup(db);
    const inventory = platesQuery(db).all();
    const loadOf = (step: WorkoutStep): string | null => {
      const implement = defs.get(step.exerciseId)?.implement;
      if (step.loadKg === null || !implement) return null;
      return loadText(step.loadKg, implement, emptyKgOf(implement), inventory);
    };
    /** Empty weight of the exercise's bar or dumbbell (0 for bodyweight moves). */
    const emptyKgOfExercise = (id: string) => {
      const implement = defs.get(id)?.implement;
      return implement ? emptyKgOf(implement) : 0;
    };
    return { defs, loadOf, emptyKgOfExercise, nameOf: (id: string) => defs.get(id)?.name ?? id };
  });
  return ctx;
}

export type WorkoutContext = ReturnType<typeof useWorkoutContext>;
