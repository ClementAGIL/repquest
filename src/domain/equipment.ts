/**
 * Built-in equipment catalogue and default home setup (from the spec). Users can tick what they
 * own, correct empty weights after weighing, and add custom equipment.
 */
import type { PlateInventory } from './plates';
import type { BuiltInEquipmentId, Implement } from './types';

export type EquipmentGroup = 'basics' | 'bench' | 'loadable' | 'fixed' | 'accessories' | 'cardio';

export const EQUIPMENT_GROUP_LABELS: Record<EquipmentGroup | 'custom', string> = {
  basics: 'Basics',
  bench: 'Benches',
  loadable: 'Loadable (plates)',
  fixed: 'Fixed weights',
  accessories: 'Accessories',
  cardio: 'Cardio machines',
  custom: 'My equipment',
};

export interface EquipmentInfo {
  id: BuiltInEquipmentId;
  name: string;
  group: EquipmentGroup;
  loadable: boolean;
  /** Default empty weight (bar / handle / kettlebell), kg; to check by weighing. */
  defaultEmptyKg: number | null;
}

export const EQUIPMENT: readonly EquipmentInfo[] = [
  { id: 'bodyweight', name: 'Bodyweight', group: 'basics', loadable: false, defaultEmptyKg: null },
  { id: 'mat', name: 'Floor mat', group: 'basics', loadable: false, defaultEmptyKg: null },
  { id: 'bench', name: 'Flat bench', group: 'bench', loadable: false, defaultEmptyKg: null },
  {
    id: 'bench_incline',
    name: 'Incline bench',
    group: 'bench',
    loadable: false,
    defaultEmptyKg: null,
  },
  {
    id: 'bench_rack',
    name: 'Bench with barbell rack',
    group: 'bench',
    loadable: false,
    defaultEmptyKg: null,
  },
  {
    id: 'barbell',
    name: 'Straight barbell',
    group: 'loadable',
    loadable: true,
    defaultEmptyKg: 12,
  },
  { id: 'ez_bar', name: 'EZ bar', group: 'loadable', loadable: true, defaultEmptyKg: 8 },
  {
    id: 'dumbbells_loadable',
    name: 'Loadable dumbbells',
    group: 'loadable',
    loadable: true,
    defaultEmptyKg: 2,
  },
  {
    id: 'kettlebell_loadable',
    name: 'Loadable kettlebell',
    group: 'loadable',
    loadable: true,
    defaultEmptyKg: null,
  },
  {
    id: 'dumbbells_fixed',
    name: 'Fixed dumbbells',
    group: 'fixed',
    loadable: false,
    defaultEmptyKg: null,
  },
  {
    id: 'kettlebell_fixed',
    name: 'Fixed kettlebells',
    group: 'fixed',
    loadable: false,
    defaultEmptyKg: null,
  },
  {
    id: 'pullup_bar',
    name: 'Pull-up bar',
    group: 'accessories',
    loadable: false,
    defaultEmptyKg: null,
  },
  {
    id: 'resistance_bands',
    name: 'Resistance bands',
    group: 'accessories',
    loadable: false,
    defaultEmptyKg: null,
  },
  {
    id: 'suspension_trainer',
    name: 'Suspension trainer (TRX)',
    group: 'accessories',
    loadable: false,
    defaultEmptyKg: null,
  },
  { id: 'step', name: 'Step', group: 'accessories', loadable: false, defaultEmptyKg: null },
  {
    id: 'medicine_ball',
    name: 'Medicine ball',
    group: 'accessories',
    loadable: false,
    defaultEmptyKg: null,
  },
  { id: 'ab_wheel', name: 'Ab wheel', group: 'accessories', loadable: false, defaultEmptyKg: null },
  {
    id: 'weighted_vest',
    name: 'Weighted vest',
    group: 'accessories',
    loadable: false,
    defaultEmptyKg: null,
  },
  {
    id: 'exercise_bike',
    name: 'Exercise bike',
    group: 'cardio',
    loadable: false,
    defaultEmptyKg: null,
  },
  { id: 'treadmill', name: 'Treadmill', group: 'cardio', loadable: false, defaultEmptyKg: null },
  { id: 'rower', name: 'Rowing machine', group: 'cardio', loadable: false, defaultEmptyKg: null },
  {
    id: 'elliptical',
    name: 'Elliptical trainer',
    group: 'cardio',
    loadable: false,
    defaultEmptyKg: null,
  },
  { id: 'jump_rope', name: 'Jump rope', group: 'cardio', loadable: false, defaultEmptyKg: null },
];

export const EQUIPMENT_BY_ID: ReadonlyMap<string, EquipmentInfo> = new Map(
  EQUIPMENT.map((e) => [e.id, e]),
);

/** Equipment holding the plates for each implement. */
export const IMPLEMENT_EQUIPMENT: Record<Implement, BuiltInEquipmentId> = {
  barbell: 'barbell',
  ez_bar: 'ez_bar',
  dumbbell_pair: 'dumbbells_loadable',
  dumbbell_single: 'dumbbells_loadable',
  kettlebell: 'kettlebell_loadable',
};

/** Always available, cannot be unticked. */
export const ALWAYS_OWNED: readonly BuiltInEquipmentId[] = ['bodyweight'];

/** The user's setup from the spec, used to pre-fill onboarding. */
export const DEFAULT_OWNED: readonly BuiltInEquipmentId[] = [
  'bodyweight',
  'mat',
  'bench',
  'bench_incline',
  'bench_rack',
  'barbell',
  'ez_bar',
  'dumbbells_loadable',
  'kettlebell_loadable',
  'exercise_bike',
  'treadmill',
  'jump_rope',
];

/** 2 × 20, 2 × 10, 4 × 5, 8 × 2, 6 × 1 kg = 102 kg of plates. */
export const DEFAULT_PLATES: PlateInventory = [
  { kg: 20, count: 2 },
  { kg: 10, count: 2 },
  { kg: 5, count: 4 },
  { kg: 2, count: 8 },
  { kg: 1, count: 6 },
];
