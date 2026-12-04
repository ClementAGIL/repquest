import { makeExercise } from './__fixtures__/exercises';
import { cuesBetween } from './workout-cues';
import { toWorkoutSteps } from './workout-plan';
import { initWorkout, workoutReducer, type WorkoutState } from './workout-machine';
import type { PlannedItem } from './program';

const item = (end: 'manual' | 'tempo'): PlannedItem => ({
  type: 'exercise',
  block: 1,
  exerciseId: end,
  prescription: {
    sets: 2,
    reps: 3,
    seconds: null,
    loadKg: null,
    restSec: 30,
    isCalibration: false,
    estimatedSec: 60,
  },
});
const defs = {
  manual: makeExercise({ id: 'manual' }),
  tempo: makeExercise({ id: 'tempo', endMode: 'tempo', tempoSecPerRep: 2 }),
};
const start = (end: 'manual' | 'tempo'): WorkoutState =>
  initWorkout(
    toWorkoutSteps([item(end)], (id) => defs[id as 'manual' | 'tempo']),
    0,
    5,
  );

describe('cuesBetween', () => {
  it('beeps 2-1 then go during the 3 s countdown', () => {
    const s = workoutReducer(start('manual'), { type: 'START_SET', now: 0 });
    expect(cuesBetween(s, 0, 3000)).toEqual(['tick', 'tick', 'go']);
    expect(cuesBetween(s, 1500, 2500)).toEqual(['tick']);
  });

  it('beeps every tempo rep and double-beeps the last one', () => {
    let s = workoutReducer(start('tempo'), { type: 'START_SET', now: 0 });
    s = workoutReducer(s, { type: 'TICK', now: 3000 });
    expect(s.phase).toBe('work');
    expect(cuesBetween(s, 3000, 9000)).toEqual(['rep', 'rep', 'double']);
  });

  it('warns 10 s before the end of a rest, then 3-2-1 and a double beep', () => {
    let s = workoutReducer(start('manual'), { type: 'START_SET', now: 0 });
    s = workoutReducer(s, { type: 'TICK', now: 3000 });
    s = workoutReducer(s, { type: 'SET_DONE', now: 10_000 });
    expect(s.phase).toBe('rest');
    expect(cuesBetween(s, 10_000, 40_000)).toEqual(['warn', 'tick', 'tick', 'tick', 'double']);
  });

  it('nudges once 30 s after the rest ended without a start', () => {
    let s = workoutReducer(start('manual'), { type: 'START_SET', now: 0 });
    s = workoutReducer(s, { type: 'TICK', now: 3000 });
    s = workoutReducer(s, { type: 'SET_DONE', now: 10_000 });
    s = workoutReducer(s, { type: 'TICK', now: 40_000 });
    expect(s.phase).toBe('awaitingStart');
    expect(cuesBetween(s, 40_000, 69_000)).toEqual([]);
    expect(cuesBetween(s, 69_000, 71_000)).toEqual(['nudge']);
  });
});
