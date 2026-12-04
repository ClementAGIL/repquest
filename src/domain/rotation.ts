/**
 * R1: 4-day rotation. It advances with the number of VALIDATED full days (a minimum version does
 * not advance it), not with the calendar: skipping a day never skips leg day.
 */
import type { DayType } from './types';

export const ROTATION: readonly DayType[] = ['upper', 'circuit', 'lower', 'cardio'];

export function dayTypeFor(validatedFullDays: number): DayType {
  const i = ((Math.floor(validatedFullDays) % ROTATION.length) + ROTATION.length) % ROTATION.length;
  return ROTATION[i]!;
}

export const DAY_TYPE_LABEL: Record<DayType, string> = {
  upper: 'Upper body',
  circuit: 'Circuit',
  lower: 'Lower body',
  cardio: 'Cardio',
};
