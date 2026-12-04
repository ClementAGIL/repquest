/**
 * Plate calculator: finds the heaviest load achievable with the plate inventory, loading the SAME
 * set of plates on every side. Exhaustive search (the inventory is small), so combinations a
 * greedy algorithm misses (e.g. 5 + 2 + 2) are found. Works in grams to avoid float errors.
 */
import type { Implement } from './types';

/** Plate weight in kg → number of plates owned. */
export type PlateInventory = readonly { kg: number; count: number }[];

export interface LoadPlan {
  /** Weight of ONE implement (one dumbbell for a pair), kg. */
  totalKg: number;
  /** Plates on each side, heaviest first, kg. */
  perSide: number[];
}

/** Sides of one implement that receive plates. */
const SIDES_PER_IMPLEMENT: Record<Implement, number> = {
  barbell: 2,
  ez_bar: 2,
  dumbbell_single: 2,
  dumbbell_pair: 2,
  kettlebell: 1,
};
/** Implements loaded at the same time (a pair of dumbbells shares the inventory). */
const COPIES: Record<Implement, number> = {
  barbell: 1,
  ez_bar: 1,
  dumbbell_single: 1,
  dumbbell_pair: 2,
  kettlebell: 1,
};

const toG = (kg: number) => Math.round(kg * 1000);
const toKg = (g: number) => g / 1000;

interface Option {
  perSideG: number;
  plates: number[]; // grams, heaviest first
}

/** Every distinct per-side load reachable, keeping the combination with the fewest plates. */
function perSideOptions(inventory: PlateInventory, loadedSides: number): Option[] {
  const types = inventory
    .filter((p) => p.kg > 0 && p.count >= loadedSides)
    .map((p) => ({ g: toG(p.kg), max: Math.floor(p.count / loadedSides) }))
    .sort((a, b) => b.g - a.g);

  const best = new Map<number, number[]>();
  const walk = (i: number, sum: number, plates: number[]) => {
    if (i === types.length) {
      const known = best.get(sum);
      if (!known || plates.length < known.length) best.set(sum, plates);
      return;
    }
    const type = types[i]!;
    for (let n = 0; n <= type.max; n++) {
      walk(i + 1, sum + n * type.g, n === 0 ? plates : [...plates, ...Array(n).fill(type.g)]);
    }
  };
  walk(0, 0, []);
  return [...best].map(([perSideG, plates]) => ({ perSideG, plates }));
}

/** All loads (one implement) achievable, ascending. */
export function achievableLoads(
  implement: Implement,
  emptyKg: number,
  inventory: PlateInventory,
): LoadPlan[] {
  const sides = SIDES_PER_IMPLEMENT[implement];
  return perSideOptions(inventory, sides * COPIES[implement])
    .map((o) => ({
      totalKg: toKg(toG(emptyKg) + sides * o.perSideG),
      perSide: o.plates.map(toKg),
    }))
    .sort((a, b) => a.totalKg - b.totalKg);
}

/**
 * Heaviest achievable load not above `targetKg` (rounded DOWN, per the safety rule).
 * Falls back to the empty implement when the target is below it.
 */
export function planLoad(
  implement: Implement,
  emptyKg: number,
  targetKg: number,
  inventory: PlateInventory,
): LoadPlan {
  const loads = achievableLoads(implement, emptyKg, inventory);
  const targetG = toG(targetKg);
  let chosen = loads[0]!;
  for (const load of loads) if (toG(load.totalKg) <= targetG) chosen = load;
  return chosen;
}

/** Smallest achievable load strictly above `currentKg`, or null when the inventory is maxed. */
export function nextLoadUp(
  implement: Implement,
  emptyKg: number,
  currentKg: number,
  inventory: PlateInventory,
): LoadPlan | null {
  const currentG = toG(currentKg);
  return (
    achievableLoads(implement, emptyKg, inventory).find((l) => toG(l.totalKg) > currentG) ?? null
  );
}

/** Heaviest achievable load strictly below `currentKg`, or null at the empty implement. */
export function nextLoadDown(
  implement: Implement,
  emptyKg: number,
  currentKg: number,
  inventory: PlateInventory,
): LoadPlan | null {
  const currentG = toG(currentKg);
  const lighter = achievableLoads(implement, emptyKg, inventory).filter(
    (l) => toG(l.totalKg) < currentG,
  );
  return lighter[lighter.length - 1] ?? null;
}

/** Human label of the plates per side, e.g. "10 + 2 kg per side". */
export function describePlates(plan: LoadPlan): string {
  if (plan.perSide.length === 0) return 'no plates';
  return `${plan.perSide.join(' + ')} kg per side`;
}
