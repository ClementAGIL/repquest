import { makeExercise } from './__fixtures__/exercises';
import { remainingSets, replacementCandidates, replacementSteps } from './exercise-replacement';
import { DEFAULT_WORKOUT_SETTINGS as S, prescribe } from './prescription';
import { initWorkout, workoutReducer } from './workout-machine';
import { toWorkoutSteps } from './workout-plan';

const bench = makeExercise({ id: 'bench', name: 'Bench', implement: 'barbell', compound: true });
const press = makeExercise({ id: 'press', name: 'Press', implement: 'dumbbell_pair' });
const dips = makeExercise({ id: 'dips', name: 'Dips' });
const pushup = makeExercise({ id: 'pushup', name: 'Push-up' });
const squat = makeExercise({ id: 'squat', name: 'Squat', category: 'lower' });
const lunge = makeExercise({ id: 'lunge', name: 'Lunge', category: 'lower', perSide: true });

describe('replacementCandidates', () => {
  it('keeps the category, skips exercises of the session, ranks loaded with loaded', () => {
    const pool = [pushup, dips, squat, press, bench];
    const ids = replacementCandidates(bench, pool, new Set(['pushup'])).map((e) => e.id);
    expect(ids).toEqual(['press', 'dips']);
  });
});

describe('replacementSteps', () => {
  it('replaces the remaining sets with no more sets than were left', () => {
    const item = {
      type: 'exercise' as const,
      block: 1 as const,
      exerciseId: 'squat',
      prescription: { ...prescribe(squat, undefined, S), sets: 3 },
    };
    let s = initWorkout(
      toWorkoutSteps([item], () => squat),
      0,
      5,
    );
    s = workoutReducer(s, { type: 'TOGGLE_SET', index: 0, now: 1 });
    expect(remainingSets(s, 0)).toBe(2);
    const steps = replacementSteps(lunge, undefined, S, { itemIndex: 0, block: 1, sets: 2 });
    expect(steps.map((st) => [st.itemIndex, st.setIndex, st.side])).toEqual([
      [0, 0, 'L'],
      [0, 0, 'R'],
      [0, 1, 'L'],
      [0, 1, 'R'],
    ]);
    expect(steps[steps.length - 1]?.lastOfItem).toBe(true);
    s = workoutReducer(s, { type: 'REPLACE_EXERCISE', itemIndex: 0, steps, now: 2 });
    expect(s.steps.map((st) => st.exerciseId)).toEqual([
      'squat',
      'lunge',
      'lunge',
      'lunge',
      'lunge',
    ]);
    expect(s).toMatchObject({ phase: 'awaitingStart', cursor: 1 });
  });
});
