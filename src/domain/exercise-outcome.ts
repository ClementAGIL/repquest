/**
 * R5 / R10 after a session: next target, load and variant of one exercise, and the message
 * shown when something goes up or down ("+2 kg on Bench press next time").
 */
import { estimateOneRepMax, workingLoad } from './calibration';
import type { ExerciseDef } from './exercise';
import { nextLoadDown, nextLoadUp, type PlateInventory } from './plates';
import { nextProgression, type ProgressionChange } from './progression';
import type { ExerciseLogData } from './session-log';
import type { Feeling, Implement, IsoDate } from './types';

/** Stored progression of an exercise (exercise_state). */
export interface ExerciseStateData {
  e1rmKg: number | null;
  workingKg: number | null;
  targetReps: number | null;
  targetSeconds: number | null;
  failStreak: number;
  lastDoneDate: IsoDate | null;
  calibratedAt: number | null;
}

export const EMPTY_STATE: ExerciseStateData = {
  e1rmKg: null,
  workingKg: null,
  targetReps: null,
  targetSeconds: null,
  failStreak: 0,
  lastDoneDate: null,
  calibratedAt: null,
};

export interface OutcomeContext {
  inventory: PlateInventory;
  emptyKgOf: (implement: Implement) => number;
  date: IsoDate;
  now: number;
}

export interface ExerciseOutcome {
  state: ExerciseStateData;
  change: ProgressionChange | 'calibrated';
  /** Set when the next session should use another variant of the chain. */
  variantStep: 1 | -1 | 0;
  message: string | null;
}

/** Assumed reps in reserve of a calibration set when the user did not say. */
const DEFAULT_RIR = 2;
const NEUTRAL_FEELING: Feeling = 3;

export function exerciseOutcome(
  def: ExerciseDef,
  log: ExerciseLogData,
  previous: ExerciseStateData,
  ctx: OutcomeContext,
): ExerciseOutcome | null {
  const done = log.sets.filter((s) => s.done);
  if (done.length === 0) return null;
  const base = { ...previous, lastDoneDate: ctx.date };
  const unchanged: ExerciseOutcome = { state: base, change: 'same', variantStep: 0, message: null };

  const test = log.isCalibration ? done[0] : undefined;
  if (test && def.implement && test.doneKg !== null && test.doneReps !== null) {
    const e1rm = estimateOneRepMax(test.doneKg, test.doneReps, test.repsInReserve ?? DEFAULT_RIR);
    const plan = workingLoad(e1rm, def.implement, ctx.emptyKgOf(def.implement), ctx.inventory);
    return {
      state: {
        ...base,
        e1rmKg: e1rm,
        workingKg: plan.totalKg,
        targetReps: def.repMin,
        calibratedAt: ctx.now,
      },
      change: 'calibrated',
      variantStep: 0,
      message: `${def.name}: working load set to ${plan.totalKg} kg.`,
    };
  }
  // Not calibrated yet (calibration set without a load): nothing to progress from.
  if (log.isCalibration || (def.implement && previous.workingKg === null)) return unchanged;

  const timed = def.kind === 'time';
  const min = timed ? def.secondsMin : def.repMin;
  const max = timed ? def.secondsMax : def.repMax;
  const target = timed ? (previous.targetSeconds ?? min) : (previous.targetReps ?? min);
  if (min === null || max === null || target === null) return unchanged;

  const doneOf = (s: (typeof done)[number]) => (timed ? s.doneSeconds : s.doneReps) ?? 0;
  const plannedOf = (s: (typeof done)[number]) => (timed ? s.plannedSeconds : s.plannedReps) ?? 0;
  const loads = done.map((s) => s.doneKg).filter((kg): kg is number => kg !== null);
  const implement = def.implement;
  const step = (find: typeof nextLoadUp) => (kg: number) =>
    implement
      ? (find(implement, ctx.emptyKgOf(implement), kg, ctx.inventory)?.totalKg ?? null)
      : null;

  const result = nextProgression({
    kind: def.kind,
    range: { min, max },
    loadKg: implement ? previous.workingKg : null,
    target,
    failStreak: previous.failStreak,
    feeling: log.feeling ?? NEUTRAL_FEELING,
    allAsPlanned:
      done.length === log.sets.length &&
      done.every((s) => doneOf(s) >= plannedOf(s) && (s.doneKg ?? 0) >= (s.plannedKg ?? 0)),
    minDone: Math.min(...done.map(doneOf)),
    minDoneKg: loads.length > 0 ? Math.min(...loads) : null,
    loadUp: step(nextLoadUp),
    loadDown: step(nextLoadDown),
  });

  return {
    state: {
      ...base,
      targetReps: timed ? previous.targetReps : result.target,
      targetSeconds: timed ? result.target : previous.targetSeconds,
      workingKg: result.loadKg ?? previous.workingKg,
      failStreak: result.failStreak,
    },
    change: result.change,
    variantStep: result.change === 'variant_up' ? 1 : result.change === 'variant_down' ? -1 : 0,
    message: describeChange(def, result.change, previous.workingKg, result.loadKg, result.target),
  };
}

function describeChange(
  def: ExerciseDef,
  change: ProgressionChange,
  fromKg: number | null,
  toKg: number | null,
  target: number,
): string | null {
  const unit = def.kind === 'time' ? 's' : ' reps';
  switch (change) {
    case 'load_up':
      return `+${round(toKg! - fromKg!)} kg on ${def.name} next time.`;
    case 'load_down':
      return `${def.name}: ${round(fromKg! - toKg!)} kg lighter next time.`;
    case 'variant_up':
      return `${def.name}: time for the harder variant.`;
    case 'variant_down':
      return `${def.name}: back to the easier variant for now.`;
    case 'up':
      return `${def.name}: ${target}${unit} next time.`;
    default:
      return null;
  }
}

const round = (kg: number) => Math.round(kg * 100) / 100;
