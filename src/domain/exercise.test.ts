import { makeExercise } from './__fixtures__/exercises';
import { collapseVariantChains, isUnlocked, neighbourVariant } from './exercise';
import type { EquipmentId } from './types';

describe('isUnlocked', () => {
  const owned = new Set<EquipmentId>(['bodyweight', 'bench', 'kettlebell_loadable']);

  it('needs one owned item in EACH group', () => {
    expect(isUnlocked([['bench'], ['dumbbells_loadable', 'kettlebell_loadable']], owned)).toBe(
      true,
    );
    expect(isUnlocked([['bench'], ['dumbbells_loadable']], owned)).toBe(false);
    expect(isUnlocked([], owned)).toBe(true);
  });
});

describe('variant chains', () => {
  const knee = makeExercise({ id: 'knee', variantChain: 'pushup', variantOrder: 1 });
  const classic = makeExercise({ id: 'classic', variantChain: 'pushup', variantOrder: 2 });
  const decline = makeExercise({ id: 'decline', variantChain: 'pushup', variantOrder: 3 });
  const plank = makeExercise({ id: 'plank', category: 'core' });
  const all = [decline, plank, classic, knee];

  it('keeps the active variant, else the easiest, plus non-chain exercises', () => {
    expect(collapseVariantChains(all, new Map([['pushup', 'classic']])).map((e) => e.id)).toEqual([
      'plank',
      'classic',
    ]);
    expect(collapseVariantChains(all, new Map()).map((e) => e.id)).toEqual(['plank', 'knee']);
  });

  it('finds the harder and easier neighbours', () => {
    expect(neighbourVariant(classic, all, 1)?.id).toBe('decline');
    expect(neighbourVariant(classic, all, -1)?.id).toBe('knee');
    expect(neighbourVariant(decline, all, 1)).toBeNull();
    expect(neighbourVariant(plank, all, 1)).toBeNull();
  });
});
