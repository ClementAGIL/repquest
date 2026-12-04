import { buildCustomExercise, DEFAULT_DRAFT, isDraftValid } from './custom-exercise';

describe('custom exercises', () => {
  it('requires a name and a valid range', () => {
    expect(isDraftValid(DEFAULT_DRAFT)).toBe(false);
    expect(isDraftValid({ ...DEFAULT_DRAFT, name: 'Curl' })).toBe(true);
    expect(isDraftValid({ ...DEFAULT_DRAFT, name: 'Curl', min: 13 })).toBe(false);
  });

  it('builds a reps exercise needing every ticked item', () => {
    const e = buildCustomExercise({
      ...DEFAULT_DRAFT,
      name: '  Curl ',
      equipment: ['bench', 'dumbbells_fixed', 'bodyweight', 'bench'],
    });
    expect(e).toMatchObject({
      name: 'Curl',
      requires: [['bench'], ['dumbbells_fixed']],
      repMin: 8,
      repMax: 12,
      secondsMin: null,
    });
  });

  it('stores the range as seconds for timed exercises', () => {
    const e = buildCustomExercise({
      ...DEFAULT_DRAFT,
      name: 'Hold',
      kind: 'time',
      min: 20,
      max: 40,
    });
    expect(e).toMatchObject({ repMin: null, secondsMin: 20, secondsMax: 40, requires: [] });
  });
});
