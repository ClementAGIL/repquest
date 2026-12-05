/**
 * Core domain types shared by the pure domain logic, the database layer and the UI.
 * Pure TypeScript: no React Native imports here.
 */

/** Built-in equipment catalogue. Users can add custom equipment (ids prefixed `custom_`). */
export const BUILT_IN_EQUIPMENT_IDS = [
  'bodyweight',
  'mat',
  'bench',
  'bench_incline',
  'bench_rack',
  'barbell',
  'ez_bar',
  'dumbbells_loadable',
  'dumbbells_fixed',
  'kettlebell_loadable',
  'kettlebell_fixed',
  'pullup_bar',
  'resistance_bands',
  'suspension_trainer',
  'step',
  'medicine_ball',
  'ab_wheel',
  'weighted_vest',
  'exercise_bike',
  'treadmill',
  'rower',
  'elliptical',
  'jump_rope',
] as const;

export type BuiltInEquipmentId = (typeof BUILT_IN_EQUIPMENT_IDS)[number];
export type CustomEquipmentId = `custom_${string}`;
export type EquipmentId = BuiltInEquipmentId | CustomEquipmentId;

/**
 * Equipment requirement of an exercise: a list of groups, at least one item of EACH group
 * must be owned. `[['bench'], ['dumbbells_loadable', 'kettlebell_loadable']]`
 * = a bench AND (loadable dumbbells OR loadable kettlebell).
 */
export type EquipmentRequirement = EquipmentId[][];

export type Category = 'upper' | 'lower' | 'core' | 'cardio';
/**
 * Day types of the rotation. 'upper' and 'lower' belong to the first rotation (before
 * 2026-12-05) and stay valid for stored sessions only.
 */
export type DayType =
  'push' | 'pull' | 'legs' | 'isolation' | 'cardio' | 'circuit' | 'upper' | 'lower';

/** What a load is put on; drives the plate calculator (sides to load). */
export type Implement = 'barbell' | 'ez_bar' | 'dumbbell_pair' | 'dumbbell_single' | 'kettlebell';

export type ExerciseKind = 'reps' | 'time';
export type SetEndMode = 'manual' | 'tempo';
export type ExerciseSource = 'starter' | 'library' | 'custom';
export type Side = 'L' | 'R';
export type Feeling = 1 | 2 | 3 | 4 | 5;
export type Block = 1 | 2 | 3 | 4 | 'finisher';

export type CardioMachine = 'exercise_bike' | 'treadmill' | 'jump_rope' | 'rower' | 'elliptical';
export type CardioMode = 'endurance' | 'intervals';

/** Local calendar day, `YYYY-MM-DD`. */
export type IsoDate = string;
/** Local time of day, `HH:mm`. */
export type TimeOfDay = string;
/** 0 = Sunday … 6 = Saturday (JS `Date#getDay`). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
