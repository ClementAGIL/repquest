import { isNull } from 'drizzle-orm';

import type { Database } from './client';
import { exerciseState } from './schema';

/**
 * Sets starting target reps (onboarding answers). Exercises already done keep their progression.
 */
export function seedTargetReps(db: Database, targets: Readonly<Record<string, number>>): void {
  db.transaction((tx) => {
    for (const [exerciseId, targetReps] of Object.entries(targets)) {
      tx.insert(exerciseState)
        .values({ exerciseId, targetReps })
        .onConflictDoUpdate({
          target: exerciseState.exerciseId,
          set: { targetReps },
          setWhere: isNull(exerciseState.lastDoneDate),
        })
        .run();
    }
  });
}
