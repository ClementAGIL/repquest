import type { ExerciseDef } from '@/domain/exercise';
import type { EquipmentRequirement } from '@/domain/types';

/** "8–12 reps", "8–12 reps per side", "20–40 s". */
export function prescriptionLabel(
  e: Pick<ExerciseDef, 'kind' | 'repMin' | 'repMax' | 'secondsMin' | 'secondsMax' | 'perSide'>,
): string {
  const [min, max, unit] =
    e.kind === 'time' ? [e.secondsMin, e.secondsMax, 's'] : [e.repMin, e.repMax, 'reps'];
  const range = min === max || max === null ? `${min ?? max ?? '?'}` : `${min ?? '?'}–${max}`;
  return `${range} ${unit}${e.perSide ? ' per side' : ''}`;
}

/** "Bench + Dumbbells or Kettlebell"; "Bodyweight" when nothing is required. */
export function requirementLabel(
  requires: EquipmentRequirement,
  nameOf: (id: string) => string,
): string {
  const groups = requires.filter((g) => g.length > 0).map((g) => g.map(nameOf).join(' or '));
  return groups.length > 0 ? groups.join(' + ') : 'Bodyweight';
}

/** Muscle names as tags: capitalised, duplicates (any case) dropped, order kept (target first). */
export function muscleTags(muscles: readonly string[]): string[] {
  const seen = new Set<string>();
  return muscles.flatMap((m) => {
    const name = m.trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key)) return [];
    seen.add(key);
    return [name.charAt(0).toUpperCase() + name.slice(1)];
  });
}
