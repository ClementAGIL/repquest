import {
  achievableLoads,
  describePlates,
  nextLoadDown,
  nextLoadUp,
  planLoad,
  type PlateInventory,
} from './plates';

/** The user's inventory from the spec: 102 kg of plates. */
const INVENTORY: PlateInventory = [
  { kg: 20, count: 2 },
  { kg: 10, count: 2 },
  { kg: 5, count: 4 },
  { kg: 2, count: 8 },
  { kg: 1, count: 6 },
];

describe('plates', () => {
  it('loads a barbell to the exact target with the fewest plates', () => {
    expect(planLoad('barbell', 12, 36, INVENTORY)).toEqual({ totalKg: 36, perSide: [10, 2] });
  });

  it('finds combinations a greedy algorithm misses', () => {
    // 6 kg per side: greedy takes the 5 and is stuck; the exhaustive search finds 3 + 3.
    const inv: PlateInventory = [
      { kg: 5, count: 2 },
      { kg: 3, count: 4 },
    ];
    expect(planLoad('barbell', 12, 24, inv)).toEqual({ totalKg: 24, perSide: [3, 3] });
  });

  it('rounds down to an achievable load', () => {
    const inv: PlateInventory = [{ kg: 2, count: 4 }];
    expect(planLoad('barbell', 12, 19, inv).totalKg).toBe(16);
  });

  it('shares the inventory across 4 sides for a pair of dumbbells', () => {
    // 8 kg dumbbell = 2 kg handle + (2 + 1) per side; needs 4 × 2 kg and 4 × 1 kg.
    expect(planLoad('dumbbell_pair', 2, 8, INVENTORY)).toEqual({ totalKg: 8, perSide: [2, 1] });
    // 20 kg plates (2) cannot be used on 4 sides.
    const heavy = achievableLoads('dumbbell_pair', 2, INVENTORY);
    expect(heavy.every((l) => !l.perSide.includes(20))).toBe(true);
  });

  it('loads a kettlebell on a single side', () => {
    expect(planLoad('kettlebell', 4, 9, INVENTORY)).toEqual({ totalKg: 9, perSide: [5] });
  });

  it('falls back to the empty implement when the target is too light', () => {
    expect(planLoad('ez_bar', 8, 5, INVENTORY)).toEqual({ totalKg: 8, perSide: [] });
  });

  it('works without float errors on fractional plates', () => {
    const inv: PlateInventory = [
      { kg: 1.25, count: 2 },
      { kg: 0.5, count: 2 },
    ];
    expect(planLoad('barbell', 10, 13.5, inv)).toEqual({ totalKg: 13.5, perSide: [1.25, 0.5] });
  });

  it('gives the next achievable step up', () => {
    expect(nextLoadUp('barbell', 12, 36, INVENTORY)?.totalKg).toBe(38);
    const tiny: PlateInventory = [{ kg: 1, count: 2 }];
    expect(nextLoadUp('barbell', 12, 14, tiny)).toBeNull();
  });

  it('gives the previous achievable step down', () => {
    expect(nextLoadDown('barbell', 12, 36, INVENTORY)?.totalKg).toBe(34);
    expect(nextLoadDown('barbell', 12, 12, INVENTORY)).toBeNull();
  });

  it('describes the plates per side', () => {
    expect(describePlates({ totalKg: 36, perSide: [10, 2] })).toBe('10 + 2 kg per side');
    expect(describePlates({ totalKg: 12, perSide: [] })).toBe('no plates');
  });
});
