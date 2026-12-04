import type { LibraryExercise } from '../library-schema';

type Required = Pick<LibraryExercise, 'id' | 'name' | 'category' | 'requires' | 'cue'>;

/** Builds a starter exercise: 8–12 reps, manual end, no media, unless overridden. */
export function define(e: Required & Partial<LibraryExercise>): LibraryExercise {
  const timed = e.kind === 'time';
  return {
    kind: 'reps',
    repMin: timed ? null : 8,
    repMax: timed ? null : 12,
    secondsMin: null,
    secondsMax: null,
    perSide: false,
    implement: null,
    compound: false,
    endMode: 'manual',
    tempoSecPerRep: null,
    variantChain: null,
    variantOrder: null,
    instructions: [],
    muscles: [],
    media: null,
    beginnerPick: false,
    ...e,
  };
}
