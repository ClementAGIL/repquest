import { makeExercise } from './__fixtures__/exercises';
import { cuesBetween } from './workout-cues';
import { toWorkoutSteps } from './workout-plan';
import { initWorkout, workoutReducer, type WorkoutState } from './workout-machine';
import type { PlannedItem } from './program';

const item = (end: 'manual' | 'tempo', sets = 2): PlannedItem => ({
  type: 'exercise',
  block: 1,
  exerciseId: end,
  prescription: {
    sets,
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

  it('warns 10 s before the end of a rest between sets, then 3-2-1 and go', () => {
    let s = workoutReducer(start('manual'), { type: 'START_SET', now: 0 });
    s = workoutReducer(s, { type: 'TICK', now: 3000 });
    s = workoutReducer(s, { type: 'SET_DONE', now: 10_000 });
    expect(s.phase).toBe('rest');
    expect(cuesBetween(s, 10_000, 40_000)).toEqual(['warn', 'tick', 'tick', 'tick', 'go']);
    // The next set starts by itself.
    expect(workoutReducer(s, { type: 'TICK', now: 40_000 })).toMatchObject({
      phase: 'work',
      cursor: 1,
    });
  });

  it('ends the rest between exercises on a double beep, then nudges once 30 s later', () => {
    const steps = toWorkoutSteps(
      [item('manual', 1), item('tempo')],
      (id) => defs[id as 'manual' | 'tempo'],
    );
    let s = workoutReducer(initWorkout(steps, 0, 5), { type: 'START_SET', now: 0 });
    s = workoutReducer(s, { type: 'TICK', now: 3000 });
    s = workoutReducer(s, { type: 'SET_DONE', now: 10_000 });
    s = workoutReducer(s, { type: 'FEELING', value: 3, now: 11_000 });
    expect(s.phase).toBe('transition');
    expect(cuesBetween(s, 11_000, 41_000).at(-1)).toBe('double');
    s = workoutReducer(s, { type: 'TICK', now: 41_000 });
    expect(s.phase).toBe('awaitingStart');
    expect(cuesBetween(s, 41_000, 70_000)).toEqual([]);
    expect(cuesBetween(s, 70_000, 72_000)).toEqual(['nudge']);
  });
});
