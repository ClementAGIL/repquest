import { makeExercise } from '@/domain/__fixtures__/exercises';

import { muscleTags, prescriptionLabel, requirementLabel } from './exercise-labels';

describe('prescriptionLabel', () => {
  it('formats reps, time and per-side ranges', () => {
    expect(prescriptionLabel(makeExercise({ id: 'a' }))).toBe('8–15 reps');
    expect(
      prescriptionLabel(makeExercise({ id: 'b', perSide: true, repMin: 10, repMax: 10 })),
    ).toBe('10 reps per side');
    expect(
      prescriptionLabel(
        makeExercise({
          id: 'c',
          kind: 'time',
          repMin: null,
          repMax: null,
          secondsMin: 20,
          secondsMax: 40,
        }),
      ),
    ).toBe('20–40 s');
  });
});

describe('requirementLabel', () => {
  it('joins alternatives with "or" and groups with "+"', () => {
    const names: Record<string, string> = {
      bench: 'Bench',
      dumbbells_fixed: 'Dumbbells',
      kettlebell_fixed: 'Kettlebell',
    };
    expect(
      requirementLabel(
        [['bench'], ['dumbbells_fixed', 'kettlebell_fixed']],
        (id) => names[id] ?? id,
      ),
    ).toBe('Bench + Dumbbells or Kettlebell');
    expect(requirementLabel([], (id) => id)).toBe('Bodyweight');
  });
});

describe('muscleTags', () => {
  it('capitalises, trims and drops duplicates in any case', () => {
    expect(muscleTags(['glutes', ' Quads', 'Glutes', '', 'lower back'])).toEqual([
      'Glutes',
      'Quads',
      'Lower back',
    ]);
  });
});
