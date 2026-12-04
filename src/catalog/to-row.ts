import type { exercise } from '@/db/schema';
import type { ExerciseSource } from '@/domain/types';

import type { LibraryExercise } from './library-schema';

export type ExerciseRow = typeof exercise.$inferInsert;

/** Maps a library / starter exercise to its database row. `mediaUri` is the local copy, if any. */
export function toExerciseRow(
  e: LibraryExercise,
  source: ExerciseSource,
  libraryVersion: string,
  mediaUri: string | null,
): ExerciseRow {
  return {
    id: e.id,
    source,
    libraryVersion,
    name: e.name,
    category: e.category,
    requires: e.requires,
    kind: e.kind,
    repMin: e.repMin,
    repMax: e.repMax,
    secondsMin: e.secondsMin,
    secondsMax: e.secondsMax,
    perSide: e.perSide,
    implement: e.implement,
    compound: e.compound,
    endMode: e.endMode,
    tempoSecPerRep: e.tempoSecPerRep,
    variantChain: e.variantChain,
    variantOrder: e.variantOrder,
    cue: e.cue,
    instructions: e.instructions,
    muscles: e.muscles,
    mediaUri,
    beginnerPick: e.beginnerPick,
    orphaned: false,
  };
}
