import { calendarWeeks, minutesPerWeek, mondayOf } from './calendar';

describe('calendarWeeks', () => {
  // 2026-12-04 is a Friday.
  const today = '2026-12-04';
  const weeks = calendarWeeks({
    today,
    weeks: 2,
    fullDays: new Set(['2026-11-24', '2026-11-26', '2026-11-30', '2026-12-03']),
    activeDays: new Set(['2026-11-24', '2026-11-26', '2026-11-30', '2026-12-01', '2026-12-03']),
  });
  const status = (d: string) => weeks.flat().find((x) => x.date === d)?.status;

  it('starts on Monday and ends with the current week', () => {
    expect(weeks).toHaveLength(2);
    expect(weeks[0]![0]!.date).toBe('2026-11-23');
    expect(weeks[1]![6]!.date).toBe('2026-12-06');
  });

  it('marks full, minimum, joker, missed, today, future and empty days', () => {
    expect(status('2026-11-23')).toBe('empty');
    expect(status('2026-11-24')).toBe('full');
    expect(status('2026-11-25')).toBe('joker');
    expect(status('2026-11-27')).toBe('missed');
    expect(status('2026-11-29')).toBe('missed');
    expect(status('2026-12-01')).toBe('minimum');
    expect(status('2026-12-02')).toBe('joker');
    expect(status('2026-12-04')).toBe('today');
    expect(status('2026-12-05')).toBe('future');
  });

  it('keeps yesterday as a joker while today is still open', () => {
    const w = calendarWeeks({
      today,
      weeks: 1,
      fullDays: new Set(['2026-12-02']),
      activeDays: new Set(['2026-12-02']),
    });
    expect(w[0]!.find((d) => d.date === '2026-12-03')?.status).toBe('joker');
  });
});

describe('minutesPerWeek', () => {
  it('sums effective minutes per Monday-first week', () => {
    expect(mondayOf('2026-12-06')).toBe('2026-11-30');
    const weeks = minutesPerWeek(
      [
        { date: '2026-11-24', effectiveSeconds: 600 },
        { date: '2026-12-01', effectiveSeconds: 300 },
        { date: '2026-12-04', effectiveSeconds: 330 },
        { date: '2026-10-01', effectiveSeconds: 999 },
      ],
      '2026-12-04',
      2,
    );
    expect(weeks).toEqual([
      { weekStart: '2026-11-23', minutes: 10 },
      { weekStart: '2026-11-30', minutes: 11 },
    ]);
  });
});
