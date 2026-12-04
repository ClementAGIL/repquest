import { computeStreak } from './streak';

const days = (...d: string[]) => new Set(d);

describe('computeStreak', () => {
  it('is empty without sessions', () => {
    expect(computeStreak(days(), '2026-12-04')).toEqual({
      current: 0,
      best: 0,
      todayDone: false,
      critical: false,
    });
  });

  it('counts consecutive days, today included once done', () => {
    const s = computeStreak(days('2026-12-02', '2026-12-03', '2026-12-04'), '2026-12-04');
    expect(s).toMatchObject({ current: 3, best: 3, todayDone: true, critical: false });
  });

  it('does not break before midnight when today is not done', () => {
    const s = computeStreak(days('2026-12-02', '2026-12-03'), '2026-12-04');
    expect(s).toMatchObject({ current: 2, todayDone: false, critical: false });
  });

  it('absorbs a single missed day (joker) and flags the critical day', () => {
    const s = computeStreak(days('2026-12-01', '2026-12-02'), '2026-12-04');
    expect(s).toMatchObject({ current: 2, critical: true });
    const after = computeStreak(days('2026-12-01', '2026-12-02', '2026-12-04'), '2026-12-04');
    expect(after).toMatchObject({ current: 3, critical: false });
  });

  it('resets after two missed days in a row and keeps the best', () => {
    const s = computeStreak(
      days('2026-11-28', '2026-11-29', '2026-11-30', '2026-12-03', '2026-12-04'),
      '2026-12-04',
    );
    expect(s).toMatchObject({ current: 2, best: 3 });
  });

  it('ignores days in the future', () => {
    expect(computeStreak(days('2026-12-10'), '2026-12-04').current).toBe(0);
  });
});
