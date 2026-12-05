import {
  MUSCLE_GROUPS,
  MUSCLE_LABELS,
  muscleGroupsFor,
  muscleGroupsOf,
  splitOf,
  worksMuscle,
} from './muscles';

describe('muscle groups', () => {
  it('maps synonyms to one group, ignoring case and spaces', () => {
    expect(muscleGroupsOf('Delts')).toEqual(['shoulders']);
    expect(muscleGroupsOf(' deltoids ')).toEqual(['shoulders']);
    expect(muscleGroupsOf('Quadriceps')).toEqual(['quads']);
    expect(muscleGroupsOf('latissimus dorsi')).toEqual(['lats']);
  });

  it('maps broad names to every group they cover, unknown names to none', () => {
    expect(muscleGroupsOf('legs')).toEqual(['quads', 'hamstrings']);
    expect(muscleGroupsOf('back')).toEqual(['upper_back', 'lats']);
    expect(muscleGroupsOf('full body')).toEqual([]);
  });

  it('tells whether an exercise works a group', () => {
    expect(worksMuscle(['Pectorals', 'triceps'], 'chest')).toBe(true);
    expect(worksMuscle(['Pectorals', 'triceps'], 'biceps')).toBe(false);
  });

  it('has a label for every group', () => {
    for (const g of MUSCLE_GROUPS) expect(MUSCLE_LABELS[g]).toBeTruthy();
  });
});

describe('muscle groups per body part', () => {
  it('lists only the groups of the body part', () => {
    expect(muscleGroupsFor('upper')).not.toContain('quads');
    expect(muscleGroupsFor('lower')).toEqual(['hips', 'glutes', 'quads', 'hamstrings', 'calves']);
    expect(muscleGroupsFor('all')).toEqual(MUSCLE_GROUPS);
  });

  it('puts every group in exactly one body part', () => {
    const parts = (['upper', 'lower', 'core', 'cardio'] as const).flatMap(muscleGroupsFor);
    expect([...parts].sort()).toEqual([...MUSCLE_GROUPS].sort());
  });
});

describe('splitOf', () => {
  const upper = (muscles: string[]) => splitOf({ category: 'upper', muscles });
  it('puts triceps with push and biceps and rear shoulders with pull', () => {
    expect(upper(['pectorals', 'triceps'])).toBe('push');
    expect(upper(['triceps'])).toBe('push');
    expect(upper(['biceps'])).toBe('pull');
    expect(upper(['rear deltoids'])).toBe('pull');
    expect(upper(['shoulders'])).toBe('push');
  });

  it('uses the body part when the target muscle is unknown, nothing for cardio', () => {
    expect(splitOf({ category: 'lower', muscles: [] })).toBe('legs');
    expect(splitOf({ category: 'core', muscles: ['full body'] })).toBe('core');
    expect(upper([])).toBeNull();
    expect(splitOf({ category: 'cardio', muscles: ['legs'] })).toBeNull();
  });
});
