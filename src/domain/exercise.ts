/**
 * Exercise model used by the domain (the merge of the stored definition and the user's edits),
 * equipment unlocking and bodyweight variant chains.
 */
import type {
  Category,
  EquipmentId,
  EquipmentRequirement,
  ExerciseKind,
  Implement,
  SetEndMode,
} from './types';

export interface ExerciseDef {
  id: string;
  name: string;
  category: Category;
  requires: EquipmentRequirement;
  kind: ExerciseKind;
  repMin: number | null;
  repMax: number | null;
  secondsMin: number | null;
  secondsMax: number | null;
  perSide: boolean;
  implement: Implement | null;
  /** Big multi-joint lift (press, row, deadlift, squat): 3 sets of 6–10. */
  compound: boolean;
  endMode: SetEndMode;
  tempoSecPerRep: number | null;
  variantChain: string | null;
  variantOrder: number | null;
}

/** An exercise is unlocked when every requirement group has at least one owned item. */
export function isUnlocked(requires: EquipmentRequirement, owned: ReadonlySet<EquipmentId>) {
  return requires.every((group) => group.length === 0 || group.some((id) => owned.has(id)));
}

export const isLoaded = (e: Pick<ExerciseDef, 'implement'>) => e.implement !== null;

/**
 * Keeps one exercise per bodyweight variant chain: the active variant when known and present,
 * otherwise the easiest one in the list.
 */
export function collapseVariantChains(
  exercises: readonly ExerciseDef[],
  activeVariantByChain: ReadonlyMap<string, string>,
): ExerciseDef[] {
  const byChain = new Map<string, ExerciseDef[]>();
  const out: ExerciseDef[] = [];
  for (const e of exercises) {
    if (!e.variantChain) out.push(e);
    else byChain.set(e.variantChain, [...(byChain.get(e.variantChain) ?? []), e]);
  }
  for (const [chain, variants] of byChain) {
    const active = variants.find((v) => v.id === activeVariantByChain.get(chain));
    const easiest = [...variants].sort((a, b) => (a.variantOrder ?? 0) - (b.variantOrder ?? 0))[0]!;
    out.push(active ?? easiest);
  }
  return out;
}

/** Next (harder: +1) or previous (easier: −1) variant in a chain, or null at either end. */
export function neighbourVariant(
  current: ExerciseDef,
  chainMembers: readonly ExerciseDef[],
  direction: 1 | -1,
): ExerciseDef | null {
  if (!current.variantChain) return null;
  const sorted = chainMembers
    .filter((e) => e.variantChain === current.variantChain)
    .sort((a, b) => (a.variantOrder ?? 0) - (b.variantOrder ?? 0));
  const i = sorted.findIndex((e) => e.id === current.id);
  return sorted[i + direction] ?? null;
}
