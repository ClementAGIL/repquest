/**
 * R10: calibration and working loads. Estimated 1RM (Epley, counting reps in reserve):
 * e1RM = load × (1 + (reps + RIR) / 30), reliable between 3 and 12 reps.
 * Working load = 75 % of e1RM (≈ top of a 10-rep range), rounded DOWN to an achievable load.
 */
import { planLoad, type LoadPlan, type PlateInventory } from './plates';
import type { Implement } from './types';

export const WORKING_LOAD_RATIO = 0.75;
export const EPLEY_MIN_REPS = 3;
export const EPLEY_MAX_REPS = 12;
/** Beating the target by this many reps triggers a new estimate. */
export const RECALIBRATION_MARGIN = 4;
/** Calibration is offered again after this many days without doing the exercise. */
export const RECALIBRATE_AFTER_DAYS = 21;
/** First test load offered when nothing is known (one bar or one dumbbell). */
export const DEFAULT_TEST_KG = 10;
/** Lighter start for single-joint moves (curl, kickback, lateral raise). */
export const ISOLATION_TEST_KG = 4;

/** Test load to start from: the default, never below the empty bar or handle. */
export const suggestedTestKg = (emptyKg: number, compound = true) =>
  Math.max(compound ? DEFAULT_TEST_KG : ISOLATION_TEST_KG, emptyKg);

export function estimateOneRepMax(loadKg: number, reps: number, repsInReserve = 0): number {
  if (loadKg <= 0 || reps <= 0) return 0;
  const effective = reps + Math.max(0, repsInReserve);
  return loadKg * (1 + effective / 30);
}

/** True when the set is in the range where Epley is reliable. */
export function isReliableEstimate(reps: number, repsInReserve = 0): boolean {
  const effective = reps + Math.max(0, repsInReserve);
  return effective >= EPLEY_MIN_REPS && effective <= EPLEY_MAX_REPS;
}

export function workingLoad(
  oneRepMaxKg: number,
  implement: Implement,
  emptyKg: number,
  inventory: PlateInventory,
): LoadPlan {
  return planLoad(implement, emptyKg, oneRepMaxKg * WORKING_LOAD_RATIO, inventory);
}

/** A set clearly above the target means the estimate is too low. */
export function needsRecalibration(targetReps: number, doneReps: number): boolean {
  return doneReps >= targetReps + RECALIBRATION_MARGIN;
}
