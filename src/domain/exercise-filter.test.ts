import { makeExercise } from './__fixtures__/exercises';
import {
  filterExercises,
  searchKey,
  selectionGroup,
  withCategory,
  type ExerciseFilter,
} from './exercise-filter';
import type { EquipmentId } from './types';

const ex = (
  id: string,
  patch: Partial<ReturnType<typeof makeExercise>> = {},
  selected = false,
) => ({
  ...makeExercise({ id, name: id, ...patch }),
  selected,
  muscles: ['chest'],
  mediaUri: null as string | null,
  imageUri: null as string | null,
  videoUri: null as string | null,
  videoUrl: null as string | null,
});

const owned = new Set<EquipmentId>(['bodyweight']);
const list = [
  ex('Push-up', {}, true),
  ex('Bench press', { requires: [['bench']] }),
  ex('Incline press', { requires: [['bench_incline']] }, true),
  ex('Squat', { category: 'lower' }),
];
const all: ExerciseFilter = {
  query: '',
  category: 'all',
  scope: 'available',
  muscle: 'all',
  media: 'any',
};
const names = (xs: { name: string }[]) => xs.map((x) => x.name);

describe('filterExercises', () => {
  it('filters by muscle group, whatever the muscle is called', () => {
    const list = [
      { ...ex('Press'), muscles: ['Delts', 'triceps'] },
      { ...ex('Raise'), muscles: ['shoulders'] },
      { ...ex('Curl'), muscles: ['biceps'] },
    ];
    expect(names(filterExercises(list, owned, { ...all, muscle: 'shoulders' }))).toEqual([
      'Press',
      'Raise',
    ]);
  });

  it('filters by media: image (animation or photo), video (file or link), or both', () => {
    const media = [
      { ...ex('Gif'), mediaUri: 'file:///gif' },
      { ...ex('Photo'), imageUri: 'file:///jpg' },
      { ...ex('Link'), videoUrl: 'https://youtu.be/x' },
      { ...ex('Full'), mediaUri: 'file:///gif', videoUri: 'file:///mp4' },
      ex('Bare'),
    ];
    const run = (m: ExerciseFilter['media']) =>
      names(filterExercises(media, owned, { ...all, media: m }));
    expect(run('any')).toHaveLength(5);
    expect(run('image')).toEqual(['Gif', 'Photo', 'Full']);
    expect(run('video')).toEqual(['Link', 'Full']);
    expect(run('both')).toEqual(['Full']);
  });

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

describe('withCategory', () => {
  it('keeps a muscle of the new body part and drops one of another', () => {
    const glutes: ExerciseFilter = { ...all, muscle: 'glutes' };
    expect(withCategory(glutes, 'lower')).toEqual({ ...glutes, category: 'lower' });
    expect(withCategory(glutes, 'upper')).toEqual({ ...all, category: 'upper' });
    expect(withCategory(glutes, 'all').muscle).toBe('glutes');
  });
});
