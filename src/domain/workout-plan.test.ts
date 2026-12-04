import { makeExercise } from './__fixtures__/exercises';
import type { PlannedItem } from './program';
import { toWorkoutSteps } from './workout-plan';

const lookup = () => makeExercise({ id: 'x' });

describe('toWorkoutSteps', () => {
  it('turns a circuit into timed stations that chain by themselves', () => {
    const circuit: PlannedItem = {
      type: 'circuit',
      block: 1,
      exerciseIds: ['a', 'b'],
      workSec: 40,
      restSec: 20,
      rounds: 2,
      roundRestSec: 60,
    };
    const steps = toWorkoutSteps([circuit], lookup);
    expect(steps.map((s) => [s.exerciseId, s.seconds, s.restAfterSec, s.autoStartNext])).toEqual([
      ['a', 40, 20, true],
      ['b', 40, 60, true],
      ['a', 40, 20, true],
      ['b', 40, 60, false],
    ]);
    expect(steps[3]?.lastOfItem).toBe(true);
  });

  it('turns intervals into work steps with automatic rests', () => {
    const cardio: PlannedItem = {
      type: 'cardio',
      block: 1,
      exerciseId: 'bike',
      plan: { mode: 'intervals', workSec: 30, restSec: 90, rounds: 3, minutes: 6 },
    };
    const steps = toWorkoutSteps([cardio], lookup);
    expect(steps.map((s) => [s.seconds, s.restAfterSec, s.autoStartNext])).toEqual([
      [30, 90, true],
      [30, 90, true],
      [30, 90, false],
    ]);
  });

  it('chains the sets of an exercise: the rest end starts the next set', () => {
    const item: PlannedItem = {
      type: 'exercise',
      block: 1,
      exerciseId: 'x',
      prescription: {
        sets: 3,
        reps: 10,
        seconds: null,
        loadKg: 20,
        restSec: 60,
        isCalibration: false,
        estimatedSec: 0,
      },
    };
    expect(toWorkoutSteps([item], lookup).map((s) => s.autoStartNext)).toEqual([true, true, false]);
  });

  it('marks only the first set of a calibrating exercise as the test set', () => {
    const calib: PlannedItem = {
      type: 'exercise',
      block: 1,
      exerciseId: 'x',
      prescription: {
        sets: 3,
        reps: 10,
        seconds: null,
        loadKg: null,
        restSec: 60,
        isCalibration: true,
        estimatedSec: 0,
      },
    };
    expect(toWorkoutSteps([calib], lookup).map((s) => s.isCalibration)).toEqual([
      true,
      false,
      false,
    ]);
  });
});
