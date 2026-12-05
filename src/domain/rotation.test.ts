import { dayTypeFor, ROTATION, upcomingDays } from './rotation';

describe('dayTypeFor', () => {
  it('cycles push → legs → cardio → pull → isolation → cardio → isolation on validated days', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((n) => dayTypeFor(n))).toEqual([...ROTATION, 'push']);
  });

  it('puts the weekly circuit on the second cardio day when it is on', () => {
    expect(dayTypeFor(2, true)).toBe('cardio');
    expect(dayTypeFor(5, true)).toBe('circuit');
    expect(dayTypeFor(12, true)).toBe('circuit');
  });
});

describe('upcomingDays', () => {
  it('starts with today, then follows the rotation from tomorrow', () => {
    const days = upcomingDays('2026-12-30', 'push', 1, false, 4);
    expect(days).toEqual([
      { date: '2026-12-30', dayType: 'push' },
      { date: '2026-12-31', dayType: 'legs' },
      { date: '2027-01-01', dayType: 'cardio' },
      { date: '2027-01-02', dayType: 'pull' },
    ]);
  });

  it('shows the weekly circuit when it is on', () => {
    const types = upcomingDays('2026-12-10', 'pull', 4, true).map((d) => d.dayType);
    expect(types).toEqual(['pull', 'isolation', 'circuit', 'isolation', 'push', 'legs', 'cardio']);
  });
});
