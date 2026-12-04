import { useState } from 'react';

import { db } from '@/db/client';
import { equipmentQuery, platesQuery } from '@/db/equipment-repository';
import { exerciseViews } from '@/db/program-repository';
import { IMPLEMENT_EQUIPMENT } from '@/domain/equipment';
import type { WorkoutStep } from '@/domain/workout-plan';
import { loadText } from '@/utils/program-labels';

/** Exercise definitions and the load / plates label of a step (read once per workout). */
export function useWorkoutContext() {
  const [ctx] = useState(() => {
    const defs = exerciseViews(db);
    const equipment = new Map(
      equipmentQuery(db)
        .all()
        .map((r) => [r.id, r]),
    );
    const inventory = platesQuery(db).all();
    const loadOf = (step: WorkoutStep): string | null => {
      const implement = defs.get(step.exerciseId)?.implement;
      if (step.loadKg === null || !implement) return null;
      const emptyKg = equipment.get(IMPLEMENT_EQUIPMENT[implement])?.emptyKg ?? 0;
      return loadText(step.loadKg, implement, emptyKg, inventory);
    };
    return { defs, loadOf, nameOf: (id: string) => defs.get(id)?.name ?? id };
  });
  return ctx;
}

export type WorkoutContext = ReturnType<typeof useWorkoutContext>;
