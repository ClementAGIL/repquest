import { DEFAULT_OWNED } from '@/domain/equipment';
import { isUnlocked } from '@/domain/exercise';
import { muscleGroupsOf } from '@/domain/muscles';
import type { Category, EquipmentId } from '@/domain/types';

import { libraryExercisesFileSchema } from '../library-schema';
import { STARTER_EXERCISES } from './index';

describe('starter library', () => {
  it('passes the library schema (unique ids, valid ranges)', () => {
    const result = libraryExercisesFileSchema.safeParse({
      formatVersion: 1,
      exercises: STARTER_EXERCISES,
    });
    expect(result.error?.issues).toBeUndefined();
    expect(STARTER_EXERCISES.length).toBeGreaterThanOrEqual(40);
  });

  it('offers at least 2 beginner picks per category with the default equipment', () => {
    const owned = new Set<EquipmentId>(DEFAULT_OWNED);
    for (const category of ['upper', 'lower', 'core', 'cardio'] as Category[]) {
      const picks = STARTER_EXERCISES.filter(
        (e) => e.category === category && e.beginnerPick && isUnlocked(e.requires, owned),
      );
      expect(picks.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('numbers each variant chain 1, 2, 3… within one category', () => {
    const chains = new Map<string, number[]>();
    for (const e of STARTER_EXERCISES) {
      if (!e.variantChain) continue;
      chains.set(e.variantChain, [...(chains.get(e.variantChain) ?? []), e.variantOrder ?? -1]);
    }
    for (const orders of chains.values()) {
      expect([...orders].sort()).toEqual(orders.map((_, i) => i + 1));
    }
  });
});

describe('starter muscles', () => {
  it('belong to a muscle group (so the Muscle filter finds them)', () => {
    const unknown = STARTER_EXERCISES.flatMap((e) => e.muscles).filter(
      (m) => m !== 'full body' && muscleGroupsOf(m).length === 0,
    );
    expect(unknown).toEqual([]);
  });
});
