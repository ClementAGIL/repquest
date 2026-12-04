import type { MeasurementInput } from '@/db/measurement-repository';

export type MeasureKey = Exclude<keyof MeasurementInput, 'date'>;

export const MEASURES: readonly { key: MeasureKey; label: string }[] = [
  { key: 'waistCm', label: 'Waist' },
  { key: 'hipsCm', label: 'Hips' },
  { key: 'chestCm', label: 'Chest' },
  { key: 'armCm', label: 'Arm' },
  { key: 'thighCm', label: 'Thigh' },
];
