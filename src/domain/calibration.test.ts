import {
  estimateOneRepMax,
  isReliableEstimate,
  needsRecalibration,
  suggestedTestKg,
  workingLoad,
} from './calibration';
import type { PlateInventory } from './plates';

const INVENTORY: PlateInventory = [
  { kg: 5, count: 4 },
  { kg: 2, count: 8 },
  { kg: 1, count: 6 },
];

describe('calibration', () => {
  it('estimates 1RM with Epley, counting reps in reserve', () => {
    expect(estimateOneRepMax(30, 8, 2)).toBeCloseTo(40);
    expect(estimateOneRepMax(30, 10)).toBeCloseTo(40);
    expect(estimateOneRepMax(0, 10)).toBe(0);
  });

  it('flags estimates outside 3–12 reps as unreliable', () => {
    expect(isReliableEstimate(8, 2)).toBe(true);
    expect(isReliableEstimate(2)).toBe(false);
    expect(isReliableEstimate(12, 2)).toBe(false);
  });

  it('sets the working load to 75 % of 1RM, rounded down to the plates (spec example)', () => {
    // 1RM 15 kg on a single dumbbell → 11.25 kg → 10 kg (2 kg handle + 4 kg per side).
    expect(workingLoad(15, 'dumbbell_single', 2, INVENTORY).totalKg).toBe(10);
  });

  it('asks for a new estimate when reps beat the target by 4 or more', () => {
    expect(needsRecalibration(10, 14)).toBe(true);
    expect(needsRecalibration(10, 13)).toBe(false);
  });
});

describe('suggestedTestKg', () => {
  it('starts lighter for single-joint moves, never below the empty implement', () => {
    expect(suggestedTestKg(2)).toBe(10);
    expect(suggestedTestKg(2, false)).toBe(4);
    expect(suggestedTestKg(12, false)).toBe(12);
  });
});
