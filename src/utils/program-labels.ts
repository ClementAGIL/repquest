/** Display text for planned items and loads (Today, workout). */
import type { CardioPlan } from '@/domain/cardio';
import { suggestedTestKg } from '@/domain/calibration';
import { planLoad, type PlateInventory } from '@/domain/plates';
import { MUSCLE_LABELS } from '@/domain/muscles';
import type { Prescription } from '@/domain/prescription';
import type { DayProgram } from '@/domain/program';
import { DAY_TYPE_LABEL } from '@/domain/rotation';
import type { Block, Implement } from '@/domain/types';

import { formatKg } from './format';

export const BLOCK_LABELS: Record<`${Block}`, string> = {
  '1': 'Block 1 · the essentials',
  '2': 'Block 2',
  '3': 'Block 3',
  '4': 'Block 4',
  finisher: 'Cardio finisher (optional)',
};

/** "3 × 8", "2 × 30 s", "3 × 10 per side", "Test set, then 2 × 8". */
export function prescriptionText(p: Prescription, perSide: boolean): string {
  const target = p.seconds !== null ? `${p.seconds} s` : `${p.reps ?? '?'}`;
  const base = `${p.sets} × ${target}${perSide ? ' per side' : ''}`;
  return p.isCalibration
    ? `Test set, then ${p.sets - 1 > 0 ? `${p.sets - 1} × ${target}` : 'done'}`
    : base;
}

export function cardioText(plan: CardioPlan): string {
  if (plan.mode === 'endurance') return `Steady pace, ${plan.minutes} min`;
  return `Intervals: ${plan.rounds} × ${plan.workSec} s hard / ${plan.restSec} s easy`;
}

/** How a load reads for each implement: weight, where the plates go, what "no plates" means. */
const WORDING: Record<Implement, { weight: string; plates: string; empty: string }> = {
  barbell: { weight: 'in total', plates: 'each side of the bar', empty: 'empty bar' },
  ez_bar: { weight: 'in total', plates: 'each side of the bar', empty: 'empty bar' },
  dumbbell_pair: { weight: 'per dumbbell', plates: 'each end', empty: 'handles only' },
  dumbbell_single: { weight: 'dumbbell', plates: 'each end', empty: 'handle only' },
  kettlebell: { weight: 'kettlebell', plates: 'added', empty: 'no plates' },
};

/** Plates of one side, heaviest first, equal ones grouped: [5, 1.25, 1.25] → "5 kg + 2 × 1.25 kg". */
export function platesText(perSide: readonly number[]): string {
  const groups: { kg: number; n: number }[] = [];
  for (const kg of perSide) {
    const last = groups[groups.length - 1];
    if (last?.kg === kg) last.n++;
    else groups.push({ kg, n: 1 });
  }
  return groups.map((g) => (g.n > 1 ? `${g.n} × ${formatKg(g.kg)}` : formatKg(g.kg))).join(' + ');
}

/**
 * "10 kg per dumbbell · each end: 2 × 2 kg", "32 kg in total · each side of the bar: 10 kg",
 * "20 kg · empty bar".
 */
export function loadText(
  loadKg: number,
  implement: Implement,
  emptyKg: number,
  inventory: PlateInventory,
): string {
  const plan = planLoad(implement, emptyKg, loadKg, inventory);
  const w = WORDING[implement];
  if (plan.perSide.length === 0) return `${formatKg(plan.totalKg)} · ${w.empty}`;
  return `${formatKg(plan.totalKg)} ${w.weight} · ${w.plates}: ${platesText(plan.perSide)}`;
}

/**
 * The load line of a planned exercise: its load with plates, or for a test set the load to start
 * from. Null for bodyweight moves.
 */
export function plannedLoadText(
  p: Pick<Prescription, 'loadKg' | 'isCalibration'>,
  implement: Implement | null,
  emptyKg: number,
  inventory: PlateInventory,
  compound = true,
): string | null {
  if (!implement) return null;
  if (p.loadKg !== null) return loadText(p.loadKg, implement, emptyKg, inventory);
  if (!p.isCalibration) return null;
  const start = suggestedTestKg(emptyKg, compound);
  return `Test set, start around ${loadText(start, implement, emptyKg, inventory)}`;
}

/** "Push · chest, shoulders, triceps", "Isolation · Chest, Triceps". */
export function dayTitle(program: Pick<DayProgram, 'dayType' | 'focus'>): string {
  const label = DAY_TYPE_LABEL[program.dayType];
  return program.focus?.length
    ? `${label} · ${program.focus.map((g) => MUSCLE_LABELS[g]).join(', ')}`
    : label;
}
