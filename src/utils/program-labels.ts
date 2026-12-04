/** Display text for planned items and loads (Today, workout). */
import type { CardioPlan } from '@/domain/cardio';
import { describePlates, planLoad, type PlateInventory } from '@/domain/plates';
import type { Prescription } from '@/domain/prescription';
import type { Block, Implement } from '@/domain/types';

import { formatKg } from './format';

export const BLOCK_LABELS: Record<`${Block}`, string> = {
  '1': 'Block 1 · the essentials',
  '2': 'Block 2',
  '3': 'Block 3',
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

/** "20 kg · 2 + 1 kg per side" (empty implement: "12 kg · empty bar"). */
export function loadText(
  loadKg: number,
  implement: Implement,
  emptyKg: number,
  inventory: PlateInventory,
): string {
  const plan = planLoad(implement, emptyKg, loadKg, inventory);
  const plates = plan.perSide.length === 0 ? 'empty' : describePlates(plan);
  const each = implement === 'dumbbell_pair' ? ' each' : '';
  return `${formatKg(plan.totalKg)}${each} · ${plates}`;
}
