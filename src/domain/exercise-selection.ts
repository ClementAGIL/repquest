/**
 * F9: the user composes their exercise list. Bodyweight variant chains (knee push-up → push-up →
 * …) are one choice: selecting it selects every member, the program then uses the active variant.
 */
import { isUnlocked, type ExerciseDef } from './exercise';
import type { Category, EquipmentId } from './types';

export const CATEGORIES: readonly Category[] = ['upper', 'lower', 'core', 'cardio'];

export const CATEGORY_LABELS: Record<Category, string> = {
  upper: 'Upper body',
  lower: 'Lower body',
  core: 'Core',
  cardio: 'Cardio',
};

/** Minimum number of choices per category, capped by what is available. */
export const MIN_PER_CATEGORY = 2;

export type SelectableExercise = ExerciseDef & { beginnerPick: boolean; selected: boolean };

export interface SelectionItem {
  /** Exercise id, or `chain:<name>` for a variant chain. */
  key: string;
  label: string;
  category: Category;
  memberIds: string[];
  beginnerPick: boolean;
  selected: boolean;
}

const byOrder = (a: ExerciseDef, b: ExerciseDef) => (a.variantOrder ?? 0) - (b.variantOrder ?? 0);

/** Unlocked exercises as selectable items (one per variant chain), sorted by category then name. */
export function selectionItems(
  exercises: readonly SelectableExercise[],
  owned: ReadonlySet<EquipmentId>,
  activeVariants: Readonly<Record<string, string>>,
): SelectionItem[] {
  const items: SelectionItem[] = [];
  const chains = new Map<string, SelectableExercise[]>();
  for (const e of exercises) {
    if (!isUnlocked(e.requires, owned)) continue;
    if (e.variantChain) chains.set(e.variantChain, [...(chains.get(e.variantChain) ?? []), e]);
    else items.push(single(e));
  }
  for (const [chain, members] of chains) {
    const sorted = [...members].sort(byOrder);
    const shown = sorted.find((m) => m.id === activeVariants[chain]) ?? sorted[0]!;
    items.push({
      key: `chain:${chain}`,
      label: sorted.length > 1 ? `${shown.name} (progression)` : shown.name,
      category: shown.category,
      memberIds: sorted.map((m) => m.id),
      beginnerPick: sorted.some((m) => m.beginnerPick),
      selected: sorted.some((m) => m.selected),
    });
  }
  const order = (c: Category) => CATEGORIES.indexOf(c);
  return items.sort(
    (a, b) => order(a.category) - order(b.category) || a.label.localeCompare(b.label),
  );
}

function single(e: SelectableExercise): SelectionItem {
  return {
    key: e.id,
    label: e.name,
    category: e.category,
    memberIds: [e.id],
    beginnerPick: e.beginnerPick,
    selected: e.selected,
  };
}

/** Starting selection: the current one, or the beginner picks when nothing is selected yet. */
export function initialSelection(items: readonly SelectionItem[]): Set<string> {
  const current = items.filter((i) => i.selected);
  return new Set(
    (current.length > 0 ? current : items.filter((i) => i.beginnerPick)).map((i) => i.key),
  );
}

/** Choices still missing per category (only categories with a shortfall). */
export function missingByCategory(
  items: readonly SelectionItem[],
  selectedKeys: ReadonlySet<string>,
): Partial<Record<Category, number>> {
  const missing: Partial<Record<Category, number>> = {};
  for (const category of CATEGORIES) {
    const inCategory = items.filter((i) => i.category === category);
    const required = Math.min(MIN_PER_CATEGORY, inCategory.length);
    const chosen = inCategory.filter((i) => selectedKeys.has(i.key)).length;
    if (chosen < required) missing[category] = required - chosen;
  }
  return missing;
}

/** Exercise ids to select and to deselect for the chosen keys (locked exercises are untouched). */
export function selectionChanges(
  items: readonly SelectionItem[],
  selectedKeys: ReadonlySet<string>,
): { select: string[]; deselect: string[] } {
  const select: string[] = [];
  const deselect: string[] = [];
  for (const i of items) (selectedKeys.has(i.key) ? select : deselect).push(...i.memberIds);
  return { select, deselect };
}
