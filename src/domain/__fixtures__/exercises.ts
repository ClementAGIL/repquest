import type { ExerciseDef } from '../exercise';

/** Builds an ExerciseDef for tests: a bodyweight 8–15 reps upper-body move unless overridden. */
export function makeExercise(patch: Partial<ExerciseDef> & Pick<ExerciseDef, 'id'>): ExerciseDef {
  return {
    name: patch.id,
    category: 'upper',
    requires: [['bodyweight']],
    kind: 'reps',
    repMin: 8,
    repMax: 15,
    secondsMin: null,
    secondsMax: null,
    perSide: false,
    implement: null,
    compound: false,
    endMode: 'manual',
    tempoSecPerRep: null,
    variantChain: null,
    variantOrder: null,
    ...patch,
  };
}
