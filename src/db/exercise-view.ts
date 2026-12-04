import type { ExerciseDef } from '@/domain/exercise';
import type { ExerciseSource, SetEndMode } from '@/domain/types';

import type { exercise, exerciseOverride } from './schema';

export type ExerciseRecord = typeof exercise.$inferSelect;
export type OverrideRecord = typeof exerciseOverride.$inferSelect;

/** What screens show: the stored exercise with the user's edits applied on top. */
export interface ExerciseView extends ExerciseDef {
  source: ExerciseSource;
  cue: string;
  instructions: string[];
  muscles: string[];
  /** Imported library animation (local file). */
  mediaUri: string | null;
  imageUri: string | null;
  videoUri: string | null;
  videoUrl: string | null;
  selected: boolean;
  favorite: boolean;
  orphaned: boolean;
  beginnerPick: boolean;
}

/**
 * `defaultEndMode` (Settings) applies to exercises the user did not set and the library did not
 * mark as tempo.
 */
export function mergeExercise(
  e: ExerciseRecord,
  o: OverrideRecord | null,
  defaultEndMode: SetEndMode = 'manual',
): ExerciseView {
  return {
    id: e.id,
    name: o?.name ?? e.name,
    category: e.category,
    requires: e.requires,
    kind: e.kind,
    repMin: o?.repMin ?? e.repMin,
    repMax: o?.repMax ?? e.repMax,
    secondsMin: e.secondsMin,
    secondsMax: e.secondsMax,
    perSide: e.perSide,
    implement: e.implement,
    compound: e.compound,
    endMode: o?.endMode ?? (e.endMode === 'tempo' ? 'tempo' : defaultEndMode),
    tempoSecPerRep: o?.tempoSecPerRep ?? e.tempoSecPerRep,
    variantChain: e.variantChain,
    variantOrder: e.variantOrder,
    source: e.source,
    cue: o?.cue ?? e.cue,
    instructions: e.instructions ?? [],
    muscles: e.muscles ?? [],
    mediaUri: e.mediaUri,
    imageUri: o?.imageUri ?? null,
    videoUri: o?.videoUri ?? null,
    videoUrl: o?.videoUrl ?? null,
    selected: o?.selected ?? false,
    favorite: o?.favorite ?? false,
    orphaned: e.orphaned,
    beginnerPick: e.beginnerPick,
  };
}
