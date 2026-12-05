/** Exercises tab: search, category and scope filters over the exercises the user can see. */
import { isUnlocked, type ExerciseDef } from './exercise';
import { muscleGroupsFor, worksMuscle, type MuscleGroup } from './muscles';
import type { Category, EquipmentId } from './types';

export type ExerciseScope = 'mine' | 'available';
/** Media an exercise must have: an image (animation or photo), a video (file or link), both. */
export type MediaFilter = 'any' | 'image' | 'video' | 'both';

export interface ExerciseFilter {
  query: string;
  category: Category | 'all';
  scope: ExerciseScope;
  muscle: MuscleGroup | 'all';
  media: MediaFilter;
}

/** Where an exercise's image and video can come from. */
export interface ExerciseMedia {
  mediaUri: string | null;
  imageUri: string | null;
  videoUri: string | null;
  videoUrl: string | null;
}

export const hasImage = (e: ExerciseMedia) => e.mediaUri !== null || e.imageUri !== null;
export const hasVideo = (e: ExerciseMedia) => e.videoUri !== null || e.videoUrl !== null;

function matchesMedia(e: ExerciseMedia, media: MediaFilter): boolean {
  switch (media) {
    case 'any':
      return true;
    case 'image':
      return hasImage(e);
    case 'video':
      return hasVideo(e);
    case 'both':
      return hasImage(e) && hasVideo(e);
  }
}

type Filterable = ExerciseDef & ExerciseMedia & { selected: boolean; muscles: readonly string[] };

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
    if (filter.muscle !== 'all' && !worksMuscle(e.muscles, filter.muscle)) return false;
    if (!matchesMedia(e, filter.media)) return false;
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

/** Changes the body part and drops a muscle that does not belong to it. */
export function withCategory(filter: ExerciseFilter, category: Category | 'all'): ExerciseFilter {
  const fits = filter.muscle === 'all' || muscleGroupsFor(category).includes(filter.muscle);
  return { ...filter, category, muscle: fits ? filter.muscle : 'all' };
}
