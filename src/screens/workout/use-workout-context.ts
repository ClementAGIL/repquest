import { useState } from 'react';

import { db } from '@/db/client';
import { emptyKgLookup, platesQuery } from '@/db/equipment-repository';
import { exerciseViews } from '@/db/program-repository';
import { suggestedTestKg } from '@/domain/calibration';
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
    /** Load a test set of the exercise starts from (lighter for single-joint moves). */
    const testKgOf = (id: string) => {
      const def = defs.get(id);
      return suggestedTestKg(def?.implement ? emptyKgOf(def.implement) : 0, def?.compound);
    };
    /** Load to start a test set from, with its plates; null for bodyweight moves. */
    const testLoadOf = (id: string): string | null => {
      const implement = defs.get(id)?.implement;
      if (!implement) return null;
      return loadText(testKgOf(id), implement, emptyKgOf(implement), inventory);
    };
    const nameOf = (id: string) => defs.get(id)?.name ?? id;
    return { defs, loadOf, testKgOf, testLoadOf, nameOf };
  });
  return ctx;
}

export type WorkoutContext = ReturnType<typeof useWorkoutContext>;
