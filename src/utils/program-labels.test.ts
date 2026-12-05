import type { Prescription } from '@/domain/prescription';

import {
  cardioText,
  dayTitle,
  loadText,
  plannedLoadText,
  platesText,
  prescriptionText,
} from './program-labels';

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
    expect(loadText(8, 'dumbbell_pair', 2, plates)).toBe(
      '8 kg per dumbbell · each end: 2 kg + 1 kg',
    );
    expect(loadText(10, 'dumbbell_pair', 2, [{ kg: 2, count: 8 }])).toBe(
      '10 kg per dumbbell · each end: 2 × 2 kg',
    );
    expect(loadText(16, 'barbell', 12, plates)).toBe('16 kg in total · each side of the bar: 2 kg');
    expect(loadText(12, 'barbell', 12, plates)).toBe('12 kg · empty bar');
    expect(platesText([5, 1.25, 1.25])).toBe('5 kg + 2 × 1.25 kg');
  });
});

describe('plannedLoadText', () => {
  const plates = [{ kg: 2, count: 8 }];
  it('gives the planned load, or a load to start a test set from', () => {
    expect(plannedLoadText({ loadKg: 10, isCalibration: false }, 'dumbbell_pair', 2, plates)).toBe(
      '10 kg per dumbbell · each end: 2 × 2 kg',
    );
    expect(plannedLoadText({ loadKg: null, isCalibration: true }, 'dumbbell_pair', 2, plates)).toBe(
      'Test set, start around 10 kg per dumbbell · each end: 2 × 2 kg',
    );
    expect(plannedLoadText({ loadKg: null, isCalibration: false }, null, 0, plates)).toBeNull();
  });
});

describe('dayTitle', () => {
  it('names the day, and the muscles of an isolation day', () => {
    expect(dayTitle({ dayType: 'legs' })).toBe('Legs and core');
    expect(dayTitle({ dayType: 'isolation', focus: ['chest', 'triceps'] })).toBe(
      'Isolation · Chest, Triceps',
    );
  });
});
