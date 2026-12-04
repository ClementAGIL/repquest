import { makeExercise } from './__fixtures__/exercises';
import { filterExercises, searchKey, selectionGroup, type ExerciseFilter } from './exercise-filter';
import type { EquipmentId } from './types';

const ex = (
  id: string,
  patch: Partial<ReturnType<typeof makeExercise>> = {},
  selected = false,
) => ({
  ...makeExercise({ id, name: id, ...patch }),
  selected,
  muscles: ['chest'],
});

const owned = new Set<EquipmentId>(['bodyweight']);
const list = [
  ex('Push-up', {}, true),
  ex('Bench press', { requires: [['bench']] }),
  ex('Incline press', { requires: [['bench_incline']] }, true),
  ex('Squat', { category: 'lower' }),
];
const all: ExerciseFilter = { query: '', category: 'all', scope: 'available' };
const names = (xs: { name: string }[]) => xs.map((x) => x.name);

describe('filterExercises', () => {
  it('shows unlocked exercises and selected ones, hides locked ones', () => {
    expect(names(filterExercises(list, owned, all))).toEqual(['Push-up', 'Incline press', 'Squat']);
  });

  it('limits to the user list', () => {
    expect(names(filterExercises(list, owned, { ...all, scope: 'mine' }))).toEqual([
      'Push-up',
      'Incline press',
    ]);
  });

  it('filters by category and by every search word, ignoring case and accents', () => {
    expect(names(filterExercises(list, owned, { ...all, category: 'lower' }))).toEqual(['Squat']);
    expect(names(filterExercises(list, owned, { ...all, query: 'PRESS incl' }))).toEqual([
      'Incline press',
    ]);
    expect(names(filterExercises(list, owned, { ...all, query: 'chest' }))).toHaveLength(3);
  });
});

describe('searchKey', () => {
  it('strips accents', () => {
    expect(searchKey('Développé Couché')).toBe('developpe couche');
  });
});

describe('selectionGroup', () => {
  it('returns the whole variant chain', () => {
    const chain = [
      makeExercise({ id: 'a', variantChain: 'push-up' }),
      makeExercise({ id: 'b', variantChain: 'push-up' }),
      makeExercise({ id: 'c' }),
    ];
    expect(selectionGroup(chain[0]!, chain)).toEqual(['a', 'b']);
    expect(selectionGroup(chain[2]!, chain)).toEqual(['c']);
  });
});
