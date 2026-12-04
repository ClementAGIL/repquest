import { makeExercise } from './__fixtures__/exercises';
import type { ExerciseDef } from './exercise';
import { DEFAULT_WORKOUT_SETTINGS as S, prescribe } from './prescription';
import type { PlannedItem } from './program';
import {
  effectiveSeconds,
  initWorkout,
  workoutReducer,
  type WorkoutEvent,
  type WorkoutState,
} from './workout-machine';
import { toWorkoutSteps } from './workout-plan';

const pushup = makeExercise({ id: 'pushup' });
const lunge = makeExercise({ id: 'lunge', category: 'lower', perSide: true });
const tempoCurl = makeExercise({ id: 'curl', endMode: 'tempo', tempoSecPerRep: 3 });
const defs = new Map<string, ExerciseDef>([pushup, lunge, tempoCurl].map((e) => [e.id, e]));
const lookup = (id: string) => defs.get(id);

const item = (e: ExerciseDef, sets: number, block: 1 | 2 | 3 = 1): PlannedItem => ({
  type: 'exercise',
  block,
  exerciseId: e.id,
  prescription: { ...prescribe(e, undefined, S), sets },
});

const T0 = 1_000_000;
const start = (items: PlannedItem[]) => initWorkout(toWorkoutSteps(items, lookup), T0, 5);
const run = (s: WorkoutState, ...events: WorkoutEvent[]) => events.reduce(workoutReducer, s);

describe('workout machine: a manual set', () => {
  it('runs countdown → work → rest → work (the next set starts by itself)', () => {
    let s = start([item(pushup, 2)]);
    expect(s.phase).toBe('ready');
    s = run(s, { type: 'START_SET', now: T0 });
    expect(s).toMatchObject({ phase: 'countdown', endsAt: T0 + 3000 });
    s = run(s, { type: 'TICK', now: T0 + 3000 });
    expect(s).toMatchObject({ phase: 'work', endsAt: null });
    s = run(s, { type: 'SET_DONE', now: T0 + 30_000 });
    expect(s).toMatchObject({ phase: 'rest', endsAt: T0 + 60_000 });
    expect(s.records[0]).toMatchObject({ done: true, doneReps: 8 });
    // The rest ends and the next set starts: no tap needed.
    s = run(s, { type: 'TICK', now: T0 + 60_000 });
    expect(s).toMatchObject({ phase: 'work', cursor: 1, endsAt: null });
  });

  it('asks for the feeling after the last set, then shows the summary', () => {
    let s = start([item(pushup, 1)]);
    s = run(s, { type: 'START_SET', now: T0 }, { type: 'TICK', now: T0 + 3000 });
    s = run(s, { type: 'SET_DONE', now: T0 + 20_000 });
    expect(s.phase).toBe('feedback');
    s = run(s, { type: 'FEELING', value: 3, now: T0 + 25_000 });
    expect(s.phase).toBe('summary');
    expect(s.feelings).toEqual({ 0: 3 });
    expect(run(s, { type: 'CLOSE' }).phase).toBe('done');
  });

  it('rests between exercises (transition), then waits for the next one', () => {
    let s = start([item(pushup, 1), item(lunge, 1, 2)]);
    s = run(s, { type: 'START_SET', now: T0 }, { type: 'TICK', now: T0 + 3000 });
    s = run(
      s,
      { type: 'SET_DONE', now: T0 + 20_000 },
      { type: 'FEELING', value: 2, now: T0 + 21_000 },
    );
    expect(s).toMatchObject({ phase: 'transition', endsAt: T0 + 51_000, cursor: 1 });
    s = run(s, { type: 'TICK', now: T0 + 51_000 });
    expect(s).toMatchObject({ phase: 'awaitingStart', cursor: 1 });
  });

  it('skips the upcoming exercise during the transition', () => {
    let s = start([item(pushup, 1), item(lunge, 1, 2), item(pushup, 1, 3)]);
    s = run(s, { type: 'START_SET', now: T0 }, { type: 'TICK', now: T0 + 3000 });
    s = run(
      s,
      { type: 'SET_DONE', now: T0 + 20_000 },
      { type: 'FEELING', value: 2, now: T0 + 21_000 },
      { type: 'SKIP_EXERCISE', now: T0 + 22_000 },
    );
    expect(s.skippedItems).toEqual([1]);
    expect(s).toMatchObject({ phase: 'awaitingStart', cursor: 3 });
    expect(s.records[0]?.done).toBe(true);
  });
});

describe('workout machine: automatic steps', () => {
  it('ends a tempo set by itself after reps × tempo', () => {
    let s = start([item(tempoCurl, 2)]);
    s = run(s, { type: 'START_SET', now: T0 }, { type: 'TICK', now: T0 + 3000 });
    expect(s.endsAt).toBe(T0 + 3000 + 8 * 3000);
    s = run(s, { type: 'TICK', now: T0 + 27_000 });
    expect(s.phase).toBe('rest');
    expect(s.records[0]?.done).toBe(true);
  });

  it('switches sides after 10 s without waiting for Start', () => {
    let s = start([item(lunge, 1)]);
    expect(s.steps.map((st) => st.side)).toEqual(['L', 'R']);
    s = run(s, { type: 'START_SET', now: T0 }, { type: 'TICK', now: T0 + 3000 });
    s = run(s, { type: 'SET_DONE', now: T0 + 20_000 });
    expect(s).toMatchObject({ phase: 'rest', endsAt: T0 + 30_000 });
    s = run(s, { type: 'TICK', now: T0 + 30_000 });
    expect(s).toMatchObject({ phase: 'work', cursor: 1 });
  });

  it('catches up on every expired timer after the app was in the background', () => {
    let s = start([item(tempoCurl, 2)]);
    s = run(s, { type: 'START_SET', now: T0 });
    s = run(s, { type: 'TICK', now: T0 + 10 * 60_000 });
    // countdown → work (tempo) → rest → work (tempo) → asks how it felt
    expect(s).toMatchObject({ phase: 'feedback', cursor: 1 });
  });
});

describe('workout machine: controls', () => {
  const working = () => {
    const s = start([item(pushup, 2)]);
    return run(s, { type: 'START_SET', now: T0 }, { type: 'TICK', now: T0 + 3000 });
  };

  it('pauses and resumes a rest with the same remaining time', () => {
    let s = run(working(), { type: 'SET_DONE', now: T0 + 13_000 });
    s = run(s, { type: 'PAUSE', now: T0 + 23_000 });
    expect(s.phase).toBe('paused');
    s = run(s, { type: 'RESUME', now: T0 + 100_000 });
    expect(s).toMatchObject({ phase: 'rest', endsAt: T0 + 120_000 });
  });

  it('keeps the set timer running from where it was paused', () => {
    let s = run(working(), { type: 'PAUSE', now: T0 + 23_000 });
    s = run(s, { type: 'RESUME', now: T0 + 100_000 });
    expect(s).toMatchObject({ phase: 'work', endsAt: null });
    // 20 s of work before the pause: the timer shows 0:20 again, not 0:00.
    expect(T0 + 100_000 - s.phaseStartedAt).toBe(20_000);
  });

  it('adds 15 s of rest or skips it', () => {
    const resting = run(working(), { type: 'SET_DONE', now: T0 + 13_000 });
    expect(run(resting, { type: 'ADD_REST', now: T0 + 14_000 }).endsAt).toBe(T0 + 58_000);
    expect(run(resting, { type: 'SKIP_REST', now: T0 + 14_000 })).toMatchObject({
      phase: 'work',
      cursor: 1,
    });
  });

  it('checks the current set when its box is tapped during work', () => {
    const s = run(working(), { type: 'TOGGLE_SET', index: 0, now: T0 + 13_000 });
    expect(s.phase).toBe('rest');
  });

  it('lets the user check and uncheck any set by hand', () => {
    let s = start([item(pushup, 3)]);
    s = run(s, { type: 'TOGGLE_SET', index: 2, now: T0 });
    expect(s.records[2]?.done).toBe(true);
    s = run(s, { type: 'TOGGLE_SET', index: 2, now: T0 });
    expect(s.records[2]?.done).toBe(false);
    s = run(s, { type: 'TOGGLE_SET', index: 0, now: T0 });
    expect(s).toMatchObject({ phase: 'awaitingStart', cursor: 1 });
  });

  it('stores the planned values of a set ticked by hand and keeps corrections on untick', () => {
    let s = start([item(pushup, 3)]);
    s = run(s, { type: 'TOGGLE_SET', index: 2, now: T0 });
    expect(s.records[2]).toMatchObject({ done: true, doneReps: 8, doneAt: T0 });
    s = run(
      s,
      { type: 'EDIT_SET', index: 2, patch: { doneReps: 5 } },
      { type: 'TOGGLE_SET', index: 2, now: T0 + 1 },
    );
    expect(s.records[2]).toMatchObject({ done: false, doneReps: 5, doneAt: null });
    s = run(s, { type: 'TOGGLE_SET', index: 2, now: T0 + 2 });
    expect(s.records[2]).toMatchObject({ done: true, doneReps: 5 });
  });

  it('records a deviation from the plan', () => {
    let s = run(working(), { type: 'EDIT_SET', index: 0, patch: { doneReps: 6, doneKg: 10 } });
    s = run(s, { type: 'SET_DONE', now: T0 + 13_000 });
    expect(s.records[0]).toMatchObject({ doneReps: 6, doneKg: 10 });
  });

  it('skips an exercise without asking for a feeling', () => {
    const s = run(start([item(pushup, 2), item(lunge, 1, 2)]), { type: 'SKIP_EXERCISE', now: T0 });
    expect(s).toMatchObject({ phase: 'awaitingStart', cursor: 2 });
    expect(s.steps[s.cursor]?.exerciseId).toBe('lunge');
  });

  it('replaces the remaining sets of an exercise', () => {
    let s = run(working(), { type: 'SET_DONE', now: T0 + 13_000 });
    const lungeSteps = toWorkoutSteps([item(lunge, 1)], lookup);
    s = run(s, { type: 'REPLACE_EXERCISE', itemIndex: 0, steps: lungeSteps, now: T0 + 14_000 });
    expect(s.steps.map((st) => st.exerciseId)).toEqual(['pushup', 'lunge', 'lunge']);
    expect(s).toMatchObject({ phase: 'awaitingStart', cursor: 1 });
    expect(s.records[0]?.done).toBe(true);
  });

  it('applies the calibrated load to the remaining sets', () => {
    const s = run(working(), {
      type: 'SET_PLANNED_LOAD',
      itemIndex: 0,
      exerciseId: 'pushup',
      loadKg: 12,
    });
    expect(s.steps.map((st) => st.loadKg)).toEqual([12, 12]);
    const other = run(working(), {
      type: 'SET_PLANNED_LOAD',
      itemIndex: 0,
      exerciseId: 'x',
      loadKg: 12,
    });
    expect(other.steps.map((st) => st.loadKg)).toEqual([null, null]);
  });
});

describe('workout machine: effective time and day validation', () => {
  it('counts effort and rest, not waiting or pauses, and validates at 5 minutes', () => {
    let s = start([item(pushup, 3)]);
    s = run(s, { type: 'START_SET', now: T0 }, { type: 'TICK', now: T0 + 3000 });
    s = run(s, { type: 'PAUSE', now: T0 + 60_000 }, { type: 'RESUME', now: T0 + 600_000 });
    expect(effectiveSeconds(s, T0 + 600_000)).toBe(60);
    s = run(s, { type: 'TICK', now: T0 + 839_000 });
    expect(s.validated).toBe(false);
    s = run(s, { type: 'TICK', now: T0 + 840_000 });
    expect(s.validated).toBe(true);
    expect(effectiveSeconds(s, T0 + 840_000)).toBe(300);
  });

  it('finishes early on request', () => {
    const s = run(start([item(pushup, 3)]), { type: 'FINISH', now: T0 });
    expect(s).toMatchObject({ phase: 'summary', validated: false });
  });
});
