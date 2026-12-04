import { levelFromXp, sessionXp, xpForLevel } from './xp';

describe('xp', () => {
  it('gives minute XP, the full-day bonus and a capped streak bonus', () => {
    expect(sessionXp({ effectiveSeconds: 15 * 60 + 59, validatedFullDay: true, streak: 6 })).toBe(
      150 + 50 + 30,
    );
    expect(sessionXp({ effectiveSeconds: 60, validatedFullDay: false, streak: 6 })).toBe(10);
    expect(sessionXp({ effectiveSeconds: 0, validatedFullDay: true, streak: 400 })).toBe(50 + 150);
  });

  it('computes levels from the quadratic curve', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(150);
    expect(levelFromXp(0)).toEqual({ level: 1, intoLevel: 0, levelSpan: 150 });
    expect(levelFromXp(149).level).toBe(1);
    expect(levelFromXp(150)).toEqual({ level: 2, intoLevel: 0, levelSpan: 300 });
    expect(levelFromXp(6750).level).toBe(10);
    expect(levelFromXp(-5).level).toBe(1);
  });
});
