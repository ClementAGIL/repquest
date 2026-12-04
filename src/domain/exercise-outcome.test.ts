import { makeExercise } from './__fixtures__/exercises';
import { EMPTY_STATE, exerciseOutcome, type OutcomeContext } from './exercise-outcome';
import type { ExerciseLogData, SetLogData } from './session-log';

const ctx: OutcomeContext = {
  inventory: [
    { kg: 10, count: 2 },
    { kg: 5, count: 2 },
    { kg: 1, count: 4 },
  ],
  emptyKgOf: () => 12,
  date: '2026-12-04',
  now: 1000,
};

const set = (patch: Partial<SetLogData> = {}): SetLogData => ({
  index: 0,
  side: null,
  plannedReps: 10,
  plannedKg: null,
  plannedSeconds: null,
  doneReps: 10,
  doneKg: null,
  doneSeconds: null,
  repsInReserve: null,
  done: true,
  doneAt: 1,
  ...patch,
});

const log = (sets: SetLogData[], patch: Partial<ExerciseLogData> = {}): ExerciseLogData => ({
  itemIndex: 0,
  exerciseId: 'x',
  order: 0,
  block: 1,
  feeling: 3,
  isCalibration: false,
  sets,
  ...patch,
});

const bench = makeExercise({
  id: 'bench',
  name: 'Bench press',
  implement: 'barbell',
  repMin: 6,
  repMax: 10,
});

describe('exerciseOutcome', () => {
  it('ignores exercises without a done set', () => {
    expect(exerciseOutcome(bench, log([set({ done: false })]), EMPTY_STATE, ctx)).toBeNull();
  });

  it('calibrates a loaded exercise from its test set (75 % of the 1RM, rounded down)', () => {
    const out = exerciseOutcome(
      bench,
      log([set({ doneKg: 30, doneReps: 8, repsInReserve: 2 })], { isCalibration: true }),
      EMPTY_STATE,
      ctx,
    )!;
    // 1RM = 30 × (1 + 10/30) = 40; 75 % = 30 kg. With a 12 kg bar and 10/5/1 kg plates the
    // loads are …, 24, 26, 32 kg: rounded down, 26 kg.
    expect(out.change).toBe('calibrated');
    expect(out.state.workingKg).toBe(26);
    expect(out.state.targetReps).toBe(6);
    expect(out.state.calibratedAt).toBe(1000);
  });

  it('adds the smallest load step once the top of the range is done as planned', () => {
    const sets = [1, 2, 3].map(() =>
      set({ plannedReps: 10, doneReps: 10, plannedKg: 30, doneKg: 30 }),
    );
    const out = exerciseOutcome(
      bench,
      log(sets),
      { ...EMPTY_STATE, workingKg: 30, targetReps: 10 },
      ctx,
    )!;
    expect(out.change).toBe('load_up');
    expect(out.state.workingKg).toBe(32);
    expect(out.state.targetReps).toBe(6);
    expect(out.message).toBe('+2 kg on Bench press next time.');
  });

  it('steps a bodyweight chain up to the harder variant', () => {
    const pushUp = makeExercise({ id: 'knee', name: 'Knee push-up', repMin: 8, repMax: 12 });
    const out = exerciseOutcome(
      pushUp,
      log([set({ plannedReps: 12, doneReps: 12 }), set({ plannedReps: 12, doneReps: 12 })]),
      { ...EMPTY_STATE, targetReps: 12 },
      ctx,
    )!;
    expect(out.variantStep).toBe(1);
    expect(out.state.targetReps).toBe(8);
  });

  it('progresses timed exercises in seconds', () => {
    const plank = makeExercise({
      id: 'plank',
      name: 'Plank',
      kind: 'time',
      repMin: null,
      repMax: null,
      secondsMin: 20,
      secondsMax: 60,
    });
    const sets = [set({ plannedReps: null, doneReps: null, plannedSeconds: 30, doneSeconds: 30 })];
    const out = exerciseOutcome(
      plank,
      log(sets, { feeling: 2 }),
      { ...EMPTY_STATE, targetSeconds: 30 },
      ctx,
    )!;
    expect(out.state.targetSeconds).toBe(35);
    expect(out.message).toBe('Plank: 35s next time.');
  });

  it('does not progress a loaded exercise that was never calibrated', () => {
    const out = exerciseOutcome(bench, log([set()]), EMPTY_STATE, ctx)!;
    expect(out.change).toBe('same');
    expect(out.state.lastDoneDate).toBe('2026-12-04');
  });
});
