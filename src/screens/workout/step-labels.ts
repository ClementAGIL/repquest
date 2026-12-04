import type { WorkoutState } from '@/domain/workout-machine';
import type { WorkoutStep } from '@/domain/workout-plan';

import type { WorkoutContext } from './use-workout-context';

const SIDE = { L: 'left side', R: 'right side' } as const;

/** "Set 2 / 3 · left side", or "Round 2 / 3" in a circuit / interval session. */
export function setLabel(state: WorkoutState, ctx: WorkoutContext): string {
  const step = state.steps[state.cursor];
  if (!step) return '';
  const sameExercise = state.steps.filter(
    (s) =>
      s.itemIndex === step.itemIndex && s.exerciseId === step.exerciseId && s.side === step.side,
  );
  const rounds = state.steps.some(
    (s) => s.itemIndex === step.itemIndex && s.exerciseId !== step.exerciseId,
  );
  const def = ctx.defs.get(step.exerciseId);
  const word = rounds || (def?.category === 'cardio' && sameExercise.length > 1) ? 'Round' : 'Set';
  const label = `${word} ${step.setIndex + 1} / ${sameExercise.length}`;
  return step.side ? `${label} · ${SIDE[step.side]}` : label;
}

/** "10 reps", "30 s", "12 min". */
export function stepTarget(step: WorkoutStep): string {
  if (step.seconds !== null) {
    return step.seconds >= 120 ? `${Math.round(step.seconds / 60)} min` : `${step.seconds} s`;
  }
  return step.isCalibration ? 'As many clean reps as you can (6–12)' : `${step.reps ?? '?'} reps`;
}
