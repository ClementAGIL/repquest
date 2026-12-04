import type { Prescription } from '@/domain/prescription';

import { cardioText, loadText, prescriptionText } from './program-labels';

const p = (patch: Partial<Prescription> = {}): Prescription => ({
  sets: 3,
  reps: 8,
  seconds: null,
  loadKg: null,
  restSec: 60,
  isCalibration: false,
  estimatedSec: 200,
  ...patch,
});

describe('program labels', () => {
  it('formats prescriptions', () => {
    expect(prescriptionText(p(), false)).toBe('3 × 8');
    expect(prescriptionText(p({ sets: 2, reps: null, seconds: 30 }), false)).toBe('2 × 30 s');
    expect(prescriptionText(p({ reps: 10 }), true)).toBe('3 × 10 per side');
    expect(prescriptionText(p({ isCalibration: true }), false)).toBe('Test set, then 2 × 8');
  });

  it('formats cardio plans', () => {
    expect(cardioText({ mode: 'endurance', minutes: 12 })).toBe('Steady pace, 12 min');
    expect(
      cardioText({ mode: 'intervals', workSec: 30, restSec: 90, rounds: 6, minutes: 12 }),
    ).toBe('Intervals: 6 × 30 s hard / 90 s easy');
  });

  it('describes the plates to load', () => {
    const plates = [
      { kg: 2, count: 4 },
      { kg: 1, count: 4 },
    ];
    expect(loadText(8, 'dumbbell_pair', 2, plates)).toBe('8 kg each · 2 + 1 kg per side');
    expect(loadText(12, 'barbell', 12, plates)).toBe('12 kg · empty');
  });
});
