import { makeExercise } from './__fixtures__/exercises';
import {
  initialSelection,
  missingByCategory,
  selectionChanges,
  selectionItems,
  type SelectableExercise,
} from './exercise-selection';
import type { EquipmentId } from './types';

const ex = (p: Partial<SelectableExercise> & { id: string }): SelectableExercise => ({
  ...makeExercise(p),
  beginnerPick: false,
  selected: false,
  ...p,
});

const owned = new Set<EquipmentId>(['bodyweight', 'mat']);
const library = [
  ex({
    id: 'knee-push-up',
    name: 'Knee push-up',
    variantChain: 'push-up',
    variantOrder: 1,
    beginnerPick: true,
  }),
  ex({ id: 'push-up', name: 'Push-up', variantChain: 'push-up', variantOrder: 2 }),
  ex({ id: 'pike', name: 'Pike push-up' }),
  ex({ id: 'bench-press', name: 'Bench press', requires: [['bench']] }),
  ex({ id: 'squat', name: 'Squat', category: 'lower', beginnerPick: true }),
  ex({ id: 'plank', name: 'Plank', category: 'core', beginnerPick: true }),
];

describe('selectionItems', () => {
  it('hides locked exercises and merges variant chains into one item', () => {
    const items = selectionItems(library, owned, { 'push-up': 'push-up' });
    expect(items.map((i) => i.key)).toEqual(['pike', 'chain:push-up', 'squat', 'plank']);
    expect(items[1]).toMatchObject({
      label: 'Push-up (progression)',
      memberIds: ['knee-push-up', 'push-up'],
      beginnerPick: true,
    });
  });

  it('labels a chain with its easiest member when no variant is active', () => {
    expect(selectionItems(library, owned, {})[0]?.label).toBe('Knee push-up (progression)');
  });
});

describe('initialSelection', () => {
  it('preselects beginner picks when nothing is selected', () => {
    const items = selectionItems(library, owned, {});
    expect([...initialSelection(items)]).toEqual(['chain:push-up', 'squat', 'plank']);
  });

  it('keeps the current selection otherwise', () => {
    const items = selectionItems(
      [...library.slice(0, 2), ex({ id: 'pike', selected: true })],
      owned,
      {},
    );
    expect([...initialSelection(items)]).toEqual(['pike']);
  });
});

describe('missingByCategory', () => {
  it('requires two per category, capped by what is available', () => {
    const items = selectionItems(library, owned, {});
    expect(missingByCategory(items, new Set(['pike', 'squat']))).toEqual({ upper: 1, core: 1 });
    expect(missingByCategory(items, new Set(['pike', 'chain:push-up', 'squat', 'plank']))).toEqual(
      {},
    );
  });
});

describe('selectionChanges', () => {
  it('expands chains and deselects the unchosen unlocked exercises only', () => {
    const items = selectionItems(library, owned, {});
    expect(selectionChanges(items, new Set(['chain:push-up', 'squat']))).toEqual({
      select: ['knee-push-up', 'push-up', 'squat'],
      deselect: ['pike', 'plank'],
    });
  });
});
