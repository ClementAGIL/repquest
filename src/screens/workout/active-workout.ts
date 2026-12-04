/** The workout in progress, saved on every change so it resumes after the app is killed. */
import { db } from '@/db/client';
import { deleteValue, getValue, setValue } from '@/db/key-value';
import { getDayProgram, getMinimumProgram, exerciseViews } from '@/db/program-repository';
import { saveSession, type SessionSummary, type WorkoutMode } from '@/db/session-repository';
import { getSettings } from '@/db/settings-repository';
import { toIsoDate } from '@/domain/dates';
import type { DayProgram } from '@/domain/program';
import type { IsoDate } from '@/domain/types';
import { initWorkout, type WorkoutState } from '@/domain/workout-machine';
import { toWorkoutSteps } from '@/domain/workout-plan';

export interface ActiveWorkout {
  date: IsoDate;
  mode: WorkoutMode;
  startedAt: number;
  program: DayProgram;
  state: WorkoutState;
}

export const saveActive = (active: ActiveWorkout) => setValue(db, 'active_workout', active);
export const clearActive = () => deleteValue(db, 'active_workout');

/** Stores a finished workout and forgets it as "in progress". */
export function finishActive(active: ActiveWorkout, now: number): SessionSummary {
  const summary = saveSession(db, { ...active, workout: active.state, now });
  clearActive();
  return summary;
}

/**
 * Resumes today's unfinished workout, or starts a new one. An unfinished workout of an earlier
 * day is stored as it was left.
 */
export function openWorkout(mode: WorkoutMode, now: number): ActiveWorkout | null {
  const date = toIsoDate(now);
  const stored = getValue<ActiveWorkout>(db, 'active_workout');
  if (stored && stored.state.phase !== 'done') {
    if (stored.date === date) return stored;
    finishActive(stored, stored.state.phaseStartedAt);
  }
  const program = mode === 'minimum' ? getMinimumProgram(db, date) : getDayProgram(db, date);
  if (!program || program.items.length === 0) return null;
  const settings = getSettings(db);
  const defs = exerciseViews(db);
  const steps = toWorkoutSteps(program.items, (id) => defs.get(id), settings.workout.secPerRep);
  const active = {
    date,
    mode,
    startedAt: now,
    program,
    state: initWorkout(steps, now, settings.minDailyMinutes),
  };
  saveActive(active);
  return active;
}
