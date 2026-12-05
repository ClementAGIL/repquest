/**
 * Muscle groups for filtering. Exercise data names muscles freely ("delts", "deltoids",
 * "shoulders"...): each known name maps to one or more canonical groups.
 */
import type { Category } from './types';

export const MUSCLE_GROUPS = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'upper_back',
  'lats',
  'lower_back',
  'abs',
  'obliques',
  'hips',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
  'cardio',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms and grip',
  upper_back: 'Upper back and traps',
  lats: 'Lats',
  lower_back: 'Lower back',
  abs: 'Abs',
  obliques: 'Obliques',
  hips: 'Hips and inner thighs',
  glutes: 'Glutes',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  calves: 'Calves and ankles',
  cardio: 'Heart (cardio)',
};

const NAMES: Record<MuscleGroup, readonly string[]> = {
  chest: ['chest', 'pectorals', 'upper chest', 'serratus anterior'],
  shoulders: [
    'shoulders',
    'delts',
    'deltoids',
    'front shoulders',
    'side shoulders',
    'rear shoulders',
    'rear deltoids',
    'rear delts',
    'rotator cuff',
  ],
  biceps: ['biceps', 'brachialis'],
  triceps: ['triceps'],
  forearms: ['forearms', 'wrist flexors', 'wrist extensors', 'grip muscles', 'hands', 'wrists'],
  upper_back: ['upper back', 'traps', 'trapezius', 'rhomboids', 'back'],
  lats: ['lats', 'latissimus dorsi', 'back'],
  lower_back: ['lower back', 'spine'],
  abs: ['abs', 'abdominals', 'lower abs', 'core'],
  obliques: ['obliques'],
  hips: ['hip flexors', 'adductors', 'abductors', 'groin', 'inner thighs'],
  glutes: ['glutes'],
  quads: ['quads', 'quadriceps', 'legs'],
  hamstrings: ['hamstrings', 'legs'],
  calves: ['calves', 'ankles', 'ankle stabilizers', 'feet'],
  cardio: ['cardiovascular system', 'heart'],
};

const GROUPS_BY_NAME = new Map<string, MuscleGroup[]>();
for (const group of MUSCLE_GROUPS) {
  for (const name of NAMES[group]) {
    GROUPS_BY_NAME.set(name, [...(GROUPS_BY_NAME.get(name) ?? []), group]);
  }
}

/** Groups a free muscle name belongs to ("Delts" → shoulders); empty when unknown. */
export const muscleGroupsOf = (name: string): readonly MuscleGroup[] =>
  GROUPS_BY_NAME.get(name.trim().toLowerCase()) ?? [];

/** True when one of the exercise's muscles belongs to the group. */
export const worksMuscle = (muscles: readonly string[], group: MuscleGroup) =>
  muscles.some((m) => muscleGroupsOf(m).includes(group));

/** The groups each body part lists in the Muscle filter (in MUSCLE_GROUPS order). */
const GROUPS_BY_CATEGORY: Record<Category, readonly MuscleGroup[]> = {
  upper: ['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'upper_back', 'lats'],
  lower: ['hips', 'glutes', 'quads', 'hamstrings', 'calves'],
  core: ['lower_back', 'abs', 'obliques'],
  cardio: ['cardio'],
};

/** Muscle groups offered for a body part; every group for 'all'. */
export const muscleGroupsFor = (category: Category | 'all'): readonly MuscleGroup[] =>
  category === 'all' ? MUSCLE_GROUPS : GROUPS_BY_CATEGORY[category];

/** The muscle groups of the exercise's target muscle (its first one). */
export const targetGroupsOf = (muscles: readonly string[]): readonly MuscleGroup[] =>
  muscles[0] === undefined ? [] : muscleGroupsOf(muscles[0]);

/** Training split of the strength days. Triceps go with push, biceps with pull. */
export type TrainingSplit = 'push' | 'pull' | 'legs' | 'core';

const SPLIT_OF_GROUP: Record<MuscleGroup, TrainingSplit | null> = {
  chest: 'push',
  shoulders: 'push',
  triceps: 'push',
  biceps: 'pull',
  forearms: 'pull',
  upper_back: 'pull',
  lats: 'pull',
  lower_back: 'core',
  abs: 'core',
  obliques: 'core',
  hips: 'legs',
  glutes: 'legs',
  quads: 'legs',
  hamstrings: 'legs',
  calves: 'legs',
  cardio: null,
};

/** Rear shoulders are pulled (reverse fly, face pull): they belong to pull day. */
const REAR_SHOULDERS = new Set(['rear shoulders', 'rear deltoids', 'rear delts']);

/** Split of an exercise from its target muscle, else its body part; null for cardio. */
export function splitOf(e: {
  category: Category;
  muscles: readonly string[];
}): TrainingSplit | null {
  if (e.category === 'cardio') return null;
  const target = e.muscles[0]?.trim().toLowerCase();
  if (target !== undefined && REAR_SHOULDERS.has(target)) return 'pull';
  const group = target === undefined ? undefined : muscleGroupsOf(target)[0];
  const split = group === undefined ? null : SPLIT_OF_GROUP[group];
  if (split) return split;
  return e.category === 'lower' ? 'legs' : e.category === 'core' ? 'core' : null;
}
