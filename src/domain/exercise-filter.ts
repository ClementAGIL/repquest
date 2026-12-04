/** Exercises tab: search, category and scope filters over the exercises the user can see. */
import { isUnlocked, type ExerciseDef } from './exercise';
import type { Category, EquipmentId } from './types';

export type ExerciseScope = 'mine' | 'available';

export interface ExerciseFilter {
  query: string;
  category: Category | 'all';
  scope: ExerciseScope;
}

type Filterable = ExerciseDef & { selected: boolean; muscles: readonly string[] };

/** Lower case without accents, for search. */
export const searchKey = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/**
 * Exercises shown in the tab. Exercises for equipment not owned stay hidden (they appear once
 * unlocked), except those already in the user's list.
 */
export function filterExercises<T extends Filterable>(
  exercises: readonly T[],
  owned: ReadonlySet<EquipmentId>,
  filter: ExerciseFilter,
): T[] {
  const words = searchKey(filter.query).split(/\s+/).filter(Boolean);
  return exercises.filter((e) => {
    if (filter.scope === 'mine' ? !e.selected : !e.selected && !isUnlocked(e.requires, owned))
      return false;
    if (filter.category !== 'all' && e.category !== filter.category) return false;
    if (words.length === 0) return true;
    const haystack = searchKey([e.name, ...e.muscles].join(' '));
    return words.every((w) => haystack.includes(w));
  });
}

/** Ids to toggle together: a whole variant chain, or the exercise alone. */
export function selectionGroup(exercise: ExerciseDef, all: readonly ExerciseDef[]): string[] {
  if (!exercise.variantChain) return [exercise.id];
  return all.filter((e) => e.variantChain === exercise.variantChain).map((e) => e.id);
}
