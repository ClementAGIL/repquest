import { addDays, dayRange, daysBetween, noonOf, toIsoDate, weekdayOf } from './dates';

describe('dates', () => {
  it('formats a local day', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(toIsoDate(new Date(2026, 11, 31, 0, 0).getTime())).toBe('2026-12-31');
  });

  it('rejects malformed or impossible dates', () => {
    expect(() => noonOf('2026-1-5')).toThrow();
    expect(() => noonOf('2026-02-30')).toThrow();
  });

  it('adds days across months, years and DST changes', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30'); // EU spring forward
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26'); // EU fall back
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('counts days between dates', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-03-30', '2026-03-28')).toBe(-2);
    expect(daysBetween('2026-12-04', '2026-12-04')).toBe(0);
  });

  it('gives the weekday and inclusive ranges', () => {
    expect(weekdayOf('2026-12-04')).toBe(5); // Friday
    expect(dayRange('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(dayRange('2026-12-04', '2026-12-03')).toEqual([]);
  });
});
