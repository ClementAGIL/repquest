/**
 * F3: replace the remaining sets of an exercise during a workout (machine taken, sore joint…).
 * Candidates come from the user's trainable list, same category, not already in today's session.
 */
import { isLoaded, type ExerciseDef } from './exercise';
import { prescribe, type ExerciseProgress, type WorkoutSettings } from './prescription';
import type { Block } from './types';
import { toWorkoutSteps, type WorkoutStep } from './workout-plan';
import type { WorkoutState } from './workout-state';

/** Same category first ranked like the original (loaded with loaded), then by name. */
export function replacementCandidates(
  current: ExerciseDef,
  pool: readonly ExerciseDef[],
  inSession: ReadonlySet<string>,
): ExerciseDef[] {
  const sameKind = (e: ExerciseDef) => (isLoaded(e) === isLoaded(current) ? 0 : 1);
  return pool
    .filter((e) => e.category === current.category && e.id !== current.id && !inSession.has(e.id))
    .sort((a, b) => sameKind(a) - sameKind(b) || a.name.localeCompare(b.name));
}

/** Number of sets of `itemIndex` not done yet (a left + right pair counts once). */
export function remainingSets(s: WorkoutState, itemIndex: number): number {
  const sets = new Set<number>();
  s.steps.forEach((st, i) => {
    if (st.itemIndex === itemIndex && !s.records[i]?.done) sets.add(st.setIndex);
  });
  return sets.size;
}

/** Steps of the replacement: its own prescription, no more sets than were left. */
export function replacementSteps(
  e: ExerciseDef,
  progress: ExerciseProgress | undefined,
  settings: WorkoutSettings,
  at: { itemIndex: number; block: Block; sets: number },
): WorkoutStep[] {
  const p = prescribe(e, progress, settings);
  const sets = Math.max(1, Math.min(p.sets, at.sets));
  const item = { type: 'exercise' as const, block: at.block, exerciseId: e.id };
  return toWorkoutSteps(
    [{ ...item, prescription: { ...p, sets } }],
    () => e,
    settings.secPerRep,
  ).map((st) => ({ ...st, itemIndex: at.itemIndex }));
}
