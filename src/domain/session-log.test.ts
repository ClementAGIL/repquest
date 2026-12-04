import { makeExercise } from './__fixtures__/exercises';
import type { DayProgram } from './program';
import { hasDoneSet, sessionLogs } from './session-log';
import { toWorkoutSteps } from './workout-plan';
import { initWorkout, workoutReducer } from './workout-machine';

const squat = makeExercise({ id: 'squat', category: 'lower', perSide: false });
const lunge = makeExercise({ id: 'lunge', category: 'lower', perSide: true });
const program: DayProgram = {
  date: '2026-12-04',
  dayType: 'lower',
  estimatedSec: 600,
  items: [
    {
      type: 'exercise',
      block: 1,
      exerciseId: 'squat',
      prescription: {
        sets: 2,
        reps: 10,
        seconds: null,
        loadKg: null,
        restSec: 30,
        isCalibration: false,
        estimatedSec: 100,
      },
    },
    {
      type: 'exercise',
      block: 2,
      exerciseId: 'lunge',
      prescription: {
        sets: 1,
        reps: 8,
        seconds: null,
        loadKg: null,
        restSec: 30,
        isCalibration: false,
        estimatedSec: 100,
      },
    },
  ],
};
const defs = new Map([squat, lunge].map((e) => [e.id, e]));

describe('sessionLogs', () => {
  it('groups sets per exercise with planned and done values and the feeling', () => {
    const steps = toWorkoutSteps(program.items, (id) => defs.get(id));
    let s = initWorkout(steps, 0, 5);
    s = workoutReducer(s, { type: 'TOGGLE_SET', index: 0, now: 10 });
    s = { ...s, feelings: { 0: 2 } };
    const logs = sessionLogs(program, s);
    expect(logs.map((l) => [l.exerciseId, l.block, l.sets.length, l.feeling])).toEqual([
      ['squat', 1, 2, 2],
      ['lunge', 2, 2, null],
    ]);
    expect(logs[0]!.sets[0]).toMatchObject({ done: true, plannedReps: 10, doneAt: 10 });
    expect(logs[1]!.sets.map((x) => x.side)).toEqual(['L', 'R']);
    expect(logs.map(hasDoneSet)).toEqual([true, false]);
  });
});
