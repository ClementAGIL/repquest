/**
 * R3 + R2.6: how many sets, which target, which rest, and how long it takes.
 * Sets never drive progression: they only depend on the time planned for the session.
 */
import { isLoaded, type ExerciseDef } from './exercise';

export interface WorkoutSettings {
  plannedMinutes: number;
  restLoadedSec: number;
  restUnloadedSec: number;
  /** Seconds per rep used for time estimates and the default tempo. */
  secPerRep: number;
}

export const DEFAULT_WORKOUT_SETTINGS: WorkoutSettings = {
  plannedMinutes: 20,
  restLoadedSec: 60,
  restUnloadedSec: 30,
  secPerRep: 3,
};

export const BLOCK_SECONDS = 5 * 60;
const SETUP_LOADED_SEC = 15;
const SIDE_SWITCH_SEC = 10;

/** Current progression of an exercise (from exercise_state). */
export interface ExerciseProgress {
  targetReps: number | null;
  targetSeconds: number | null;
  workingKg: number | null;
}

export interface Prescription {
  sets: number;
  reps: number | null;
  seconds: number | null;
  loadKg: number | null;
  restSec: number;
  /** Loaded exercise never calibrated: its first set is a calibration test set. */
  isCalibration: boolean;
  estimatedSec: number;
}

/** [min, max] sets per R3. */
function setBounds(e: ExerciseDef): [number, number] {
  if (e.kind === 'time') return [2, 2];
  if (isLoaded(e) && e.compound) return [3, 3];
  return [2, 3];
}

function effortSec(e: ExerciseDef, reps: number | null, seconds: number | null, secPerRep: number) {
  const oneSide =
    e.kind === 'time' ? (seconds ?? 0) : (reps ?? 0) * (e.tempoSecPerRep ?? secPerRep);
  return e.perSide ? oneSide * 2 + SIDE_SWITCH_SEC : oneSide;
}

export function estimateSeconds(
  e: ExerciseDef,
  sets: number,
  reps: number | null,
  seconds: number | null,
  settings: WorkoutSettings,
): number {
  const rest = isLoaded(e) ? settings.restLoadedSec : settings.restUnloadedSec;
  const setup = isLoaded(e) ? SETUP_LOADED_SEC : 0;
  return setup + sets * (effortSec(e, reps, seconds, settings.secPerRep) + rest);
}

/** Prescription sized to fit `budgetSec` (one 5-minute block by default). */
export function prescribe(
  e: ExerciseDef,
  progress: ExerciseProgress | undefined,
  settings: WorkoutSettings,
  budgetSec = BLOCK_SECONDS,
): Prescription {
  const reps = e.kind === 'reps' ? (progress?.targetReps ?? e.repMin ?? 8) : null;
  const seconds = e.kind === 'time' ? (progress?.targetSeconds ?? e.secondsMin ?? 20) : null;
  const loadKg = isLoaded(e) ? (progress?.workingKg ?? null) : null;
  const [minSets, maxSets] = setBounds(e);
  let sets = maxSets;
  while (sets > minSets && estimateSeconds(e, sets, reps, seconds, settings) > budgetSec) sets -= 1;
  return {
    sets,
    reps,
    seconds,
    loadKg,
    restSec: isLoaded(e) ? settings.restLoadedSec : settings.restUnloadedSec,
    isCalibration: isLoaded(e) && loadKg === null,
    estimatedSec: estimateSeconds(e, sets, reps, seconds, settings),
  };
}
