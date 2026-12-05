/**
 * R1 (2026-12-05): 7-day rotation. It advances with the number of VALIDATED full days (a minimum
 * version does not advance it), not with the calendar: skipping a day never skips pull day.
 */
import type { DayType } from './types';

export type RotationDay = Exclude<DayType, 'upper' | 'lower'>;

export const ROTATION: readonly RotationDay[] = [
  'push',
  'legs',
  'cardio',
  'pull',
  'isolation',
  'cardio',
  'isolation',
];

/** With the weekly circuit on, the circuit takes the second cardio day. */
const CIRCUIT_SLOT = 5;

export function rotationFor(circuitDay: boolean): readonly RotationDay[] {
  return circuitDay ? ROTATION.map((d, i) => (i === CIRCUIT_SLOT ? 'circuit' : d)) : ROTATION;
}

export function dayTypeFor(validatedFullDays: number, circuitDay = false): RotationDay {
  const rotation = rotationFor(circuitDay);
  const n = rotation.length;
  return rotation[((Math.floor(validatedFullDays) % n) + n) % n]!;
}

export const DAY_TYPE_LABEL: Record<DayType, string> = {
  push: 'Push · chest, shoulders, triceps',
  pull: 'Pull · back, rear shoulders, biceps',
  legs: 'Legs and core',
  isolation: 'Isolation',
  cardio: 'Cardio',
  circuit: 'Circuit',
  upper: 'Upper body',
  lower: 'Lower body',
};
