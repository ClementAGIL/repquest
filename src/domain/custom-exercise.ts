/** F9: exercises created by the user from a short form. */
import type { Category, EquipmentId, ExerciseKind, Implement } from './types';

export interface CustomExerciseDraft {
  name: string;
  category: Category;
  kind: ExerciseKind;
  /** Reps or seconds, depending on `kind`. */
  min: number;
  max: number;
  perSide: boolean;
  implement: Implement | null;
  /** Equipment needed (all of it); empty = bodyweight. */
  equipment: EquipmentId[];
  cue: string;
}

export const DEFAULT_DRAFT: CustomExerciseDraft = {
  name: '',
  category: 'upper',
  kind: 'reps',
  min: 8,
  max: 12,
  perSide: false,
  implement: null,
  equipment: [],
  cue: '',
};

export const isDraftValid = (d: CustomExerciseDraft) =>
  d.name.trim().length > 0 && d.min > 0 && d.min <= d.max;

/** The stored definition (library format without id and media). */
export function buildCustomExercise(d: CustomExerciseDraft) {
  const reps = d.kind === 'reps';
  return {
    name: d.name.trim().slice(0, 120),
    category: d.category,
    requires: [...new Set(d.equipment)].filter((id) => id !== 'bodyweight').map((id) => [id]),
    kind: d.kind,
    repMin: reps ? d.min : null,
    repMax: reps ? d.max : null,
    secondsMin: reps ? null : d.min,
    secondsMax: reps ? null : d.max,
    perSide: d.perSide,
    implement: d.implement,
    compound: false,
    endMode: 'manual' as const,
    tempoSecPerRep: null,
    variantChain: null,
    variantOrder: null,
    cue: d.cue.trim().slice(0, 300),
    instructions: [],
    muscles: [],
    beginnerPick: false,
  };
}
