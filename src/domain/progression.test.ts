import { nextProgression, type ProgressionInput } from './progression';

const loadUp = (kg: number) => (kg < 40 ? kg + 2 : null);
const loadDown = (kg: number) => (kg > 12 ? kg - 2 : null);

/** A 3 × 8–12 loaded exercise at 30 kg, target 10 reps, everything done as planned. */
const base: ProgressionInput = {
  kind: 'reps',
  range: { min: 8, max: 12 },
  loadKg: 30,
  target: 10,
  failStreak: 0,
  feeling: 3,
  allAsPlanned: true,
  minDone: 10,
  minDoneKg: 30,
  loadUp,
  loadDown,
};
const run = (patch: Partial<ProgressionInput>) => nextProgression({ ...base, ...patch });

describe('nextProgression (loaded)', () => {
  it.each([
    [1, 12, 'up'],
    [2, 11, 'up'],
    [3, 11, 'up'],
    [4, 10, 'same'],
    [5, 8, 'down'],
  ] as const)('feeling %i → target %i (%s)', (feeling, target, change) => {
    expect(run({ feeling })).toMatchObject({ target, loadKg: 30, change });
  });

  it('keeps the target on feeling 3 when sets were not done as planned', () => {
    expect(run({ feeling: 3, allAsPlanned: false, minDone: 10 })).toMatchObject({
      target: 10,
      failStreak: 1,
    });
  });

  it('adds load and restarts at the bottom once every set hits the top', () => {
    expect(run({ target: 12, minDone: 12, feeling: 3 })).toMatchObject({
      target: 8,
      loadKg: 32,
      change: 'load_up',
    });
  });

  it('adds load on "very easy" when +2 reps would leave the range', () => {
    expect(run({ target: 11, minDone: 11, feeling: 1 })).toMatchObject({
      target: 8,
      loadKg: 32,
      change: 'load_up',
    });
  });

  it('stays at the top when the inventory cannot go heavier', () => {
    expect(run({ loadKg: 40, minDoneKg: 40, target: 12, minDone: 12 })).toMatchObject({
      target: 12,
      loadKg: 40,
      change: 'same',
    });
  });

  it('goes back to the previous load on "too hard" at the bottom of the range', () => {
    expect(run({ target: 8, minDone: 8, feeling: 5 })).toMatchObject({
      target: 10,
      loadKg: 28,
      change: 'load_down',
    });
  });

  it('steps down after two sessions in a row not done as planned', () => {
    expect(run({ feeling: 4, allAsPlanned: false, failStreak: 1, minDone: 10 })).toMatchObject({
      target: 8,
      failStreak: 0,
      change: 'down',
    });
  });

  it('uses what was actually done as the baseline after a deviation', () => {
    expect(run({ feeling: 4, allAsPlanned: false, minDone: 9, minDoneKg: 28 })).toMatchObject({
      target: 9,
      loadKg: 28,
      change: 'down',
    });
  });
});

describe('nextProgression (bodyweight and timed)', () => {
  const bodyweight = { loadKg: null, minDoneKg: null, range: { min: 5, max: 15 } };

  it('moves to the next variant at the top of the range', () => {
    expect(run({ ...bodyweight, target: 15, minDone: 15 })).toMatchObject({
      target: 5,
      loadKg: null,
      change: 'variant_up',
    });
  });

  it('moves to the easier variant on "too hard" at the bottom', () => {
    expect(run({ ...bodyweight, target: 5, minDone: 5, feeling: 5 })).toMatchObject({
      target: 13,
      change: 'variant_down',
    });
  });

  it('progresses timed exercises in 5-second steps, capped at the top', () => {
    const plank = { ...bodyweight, kind: 'time' as const, range: { min: 20, max: 60 } };
    expect(run({ ...plank, target: 30, minDone: 30, feeling: 2 })).toMatchObject({ target: 35 });
    expect(run({ ...plank, target: 60, minDone: 60 })).toMatchObject({
      target: 60,
      change: 'same',
    });
  });
});
