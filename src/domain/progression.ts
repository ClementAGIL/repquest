/**
 * R5: per-exercise progression after a session, driven by the 1–5 feeling.
 * - Loaded: double progression (reps up to the top of the range, then the smallest load step up
 *   and reps back to the bottom).
 * - Bodyweight: reps up to the top, then the next (harder) variant of the chain.
 * - Timed (planks…): seconds instead of reps.
 * When the user deviated from the plan, the ACTUAL performance is the baseline.
 */
import type { ExerciseKind, Feeling } from './types';

export interface Range {
  min: number;
  max: number;
}

export interface ProgressionInput {
  kind: ExerciseKind;
  range: Range;
  /** `null` for bodyweight / timed exercises. */
  loadKg: number | null;
  target: number;
  failStreak: number;
  feeling: Feeling;
  /** Every set done as planned (reps/seconds and load). */
  allAsPlanned: boolean;
  /** Lowest reps (or seconds) actually done across sets. */
  minDone: number;
  /** Lowest load actually used across sets (null when not loaded). */
  minDoneKg: number | null;
  /** Load steps achievable with the inventory; null when there is none. */
  loadUp: (kg: number) => number | null;
  loadDown: (kg: number) => number | null;
}

export type ProgressionChange =
  'same' | 'up' | 'down' | 'load_up' | 'load_down' | 'variant_up' | 'variant_down';

export interface ProgressionResult {
  target: number;
  loadKg: number | null;
  failStreak: number;
  change: ProgressionChange;
}

/** Seconds step for timed exercises, reps step for the others. */
const unitStep = (kind: ExerciseKind) => (kind === 'time' ? 5 : 1);
const clamp = (v: number, r: Range) => Math.min(r.max, Math.max(r.min, v));

export function nextProgression(input: ProgressionInput): ProgressionResult {
  const { kind, range, feeling } = input;
  const loaded = input.loadKg !== null;
  const unit = unitStep(kind);
  // Deviation from the plan: what was really done is the new baseline.
  const target = input.allAsPlanned ? input.target : Math.min(input.target, input.minDone);
  const loadKg = input.allAsPlanned || input.minDoneKg === null ? input.loadKg : input.minDoneKg;
  const failStreak = input.allAsPlanned ? 0 : input.failStreak + 1;

  if (feeling === 5 || failStreak >= 2) return stepDown(input, target, loadKg);

  const reachedTop = input.allAsPlanned && input.minDone >= range.max;
  if (reachedTop || (feeling === 1 && target + 2 * unit > range.max)) {
    return stepUp(input, loadKg, failStreak);
  }

  const gain = feeling === 1 ? 2 : feeling === 2 ? 1 : feeling === 3 && input.allAsPlanned ? 1 : 0;
  const next = clamp(target + gain * unit, range);
  return {
    target: next,
    loadKg: loaded ? loadKg : null,
    failStreak,
    change: next > target ? 'up' : next < input.target ? 'down' : 'same',
  };
}

/** Top of the range reached: heavier load (or harder variant), reps back to the bottom. */
function stepUp(input: ProgressionInput, loadKg: number | null, failStreak: number) {
  const { range } = input;
  if (loadKg === null) {
    if (input.kind === 'time') {
      return { target: range.max, loadKg: null, failStreak, change: 'same' as const };
    }
    return { target: range.min, loadKg: null, failStreak, change: 'variant_up' as const };
  }
  const heavier = input.loadUp(loadKg);
  if (heavier === null) return { target: range.max, loadKg, failStreak, change: 'same' as const };
  return { target: range.min, loadKg: heavier, failStreak, change: 'load_up' as const };
}

/** Too hard: −2 reps, or the previous load / easier variant at the bottom of the range. */
function stepDown(input: ProgressionInput, target: number, loadKg: number | null) {
  const { range, kind } = input;
  const lowered = target - 2 * unitStep(kind);
  if (lowered >= range.min) {
    return { target: lowered, loadKg, failStreak: 0, change: 'down' as const };
  }
  // Back to where the previous level ended, minus a margin.
  const restart = Math.max(range.min, range.max - 2 * unitStep(kind));
  if (loadKg === null) {
    if (kind === 'time') {
      return { target: range.min, loadKg: null, failStreak: 0, change: 'down' as const };
    }
    return { target: restart, loadKg: null, failStreak: 0, change: 'variant_down' as const };
  }
  const lighter = input.loadDown(loadKg);
  if (lighter === null)
    return { target: range.min, loadKg, failStreak: 0, change: 'down' as const };
  return { target: restart, loadKg: lighter, failStreak: 0, change: 'load_down' as const };
}
