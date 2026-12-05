/** Which muscle groups were trained when: isolation days pick the rested ones first. */
import { addDays } from './dates';
import { targetGroupsOf, type MuscleGroup } from './muscles';
import { shuffled, type Random } from './random';
import type { Category, IsoDate } from './types';

/** One exercise done in a recent session. */
export interface TrainingRecord {
  date: IsoDate;
  category: Category;
  muscles: readonly string[];
}

/** Latest date each group was the target of an exercise (cardio does not count). */
export function lastTrainedByGroup(history: readonly TrainingRecord[]): Map<MuscleGroup, IsoDate> {
  const out = new Map<MuscleGroup, IsoDate>();
  for (const r of history) {
    if (r.category === 'cardio') continue;
    for (const g of targetGroupsOf(r.muscles)) {
      const last = out.get(g);
      if (last === undefined || r.date > last) out.set(g, r.date);
    }
  }
  return out;
}

/**
 * Groups ordered for an isolation day: rested ones first (not trained today or yesterday, so
 * at least 48 h of rest), least recently trained first, ties in random order; the others last.
 */
export function restedFirst(
  groups: readonly MuscleGroup[],
  lastTrained: ReadonlyMap<MuscleGroup, IsoDate>,
  today: IsoDate,
  random: Random,
): MuscleGroup[] {
  const yesterday = addDays(today, -1);
  const last = (g: MuscleGroup) => lastTrained.get(g) ?? '';
  const sorted = shuffled(groups, random).sort((a, b) => last(a).localeCompare(last(b)));
  const rested = sorted.filter((g) => last(g) < yesterday);
  return [...rested, ...sorted.filter((g) => !rested.includes(g))];
}
