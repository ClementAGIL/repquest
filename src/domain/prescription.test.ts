import { makeExercise } from './__fixtures__/exercises';
import { DEFAULT_WORKOUT_SETTINGS as S, estimateSeconds, prescribe } from './prescription';

const bench = makeExercise({
  id: 'bench',
  implement: 'barbell',
  compound: true,
  repMin: 6,
  repMax: 10,
});
const curl = makeExercise({ id: 'curl', implement: 'dumbbell_pair', repMin: 10, repMax: 15 });
const pushup = makeExercise({ id: 'pushup' });
const plank = makeExercise({
  id: 'plank',
  category: 'core',
  kind: 'time',
  repMin: null,
  repMax: null,
  secondsMin: 20,
  secondsMax: 60,
});
const lunge = makeExercise({
  id: 'lunge',
  category: 'lower',
  perSide: true,
  repMin: 8,
  repMax: 12,
});

describe('prescribe', () => {
  it('gives a compound lift 3 sets, its load and 60 s rest', () => {
    const p = prescribe(bench, { targetReps: 8, targetSeconds: null, workingKg: 36 }, S);
    expect(p).toMatchObject({ sets: 3, reps: 8, loadKg: 36, restSec: 60, isCalibration: false });
    // 15 s setup + 3 × (8 × 3 s + 60 s)
    expect(p.estimatedSec).toBe(15 + 3 * (24 + 60));
  });

  it('flags a loaded exercise without working load for calibration', () => {
    expect(prescribe(curl, undefined, S)).toMatchObject({
      reps: 10,
      loadKg: null,
      isCalibration: true,
    });
  });

  it('gives bodyweight moves 30 s rest and starts at the bottom of the range', () => {
    expect(prescribe(pushup, undefined, S)).toMatchObject({ sets: 3, reps: 8, restSec: 30 });
  });

  it('gives timed core work 2 sets', () => {
    expect(
      prescribe(plank, { targetReps: null, targetSeconds: 30, workingKg: null }, S),
    ).toMatchObject({
      sets: 2,
      seconds: 30,
      reps: null,
    });
  });

  it('drops to 2 sets when 3 would not fit the time budget', () => {
    expect(
      prescribe(pushup, { targetReps: 15, targetSeconds: null, workingKg: null }, S, 200).sets,
    ).toBe(2);
  });

  it('counts both sides and the switch for unilateral moves', () => {
    expect(estimateSeconds(lunge, 2, 10, null, S)).toBe(2 * (10 * 3 * 2 + 10 + 30));
  });
});
