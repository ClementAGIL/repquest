import { addTime, dateAtTime, removeTime, replaceTime, timeOfDate } from './time-list';

describe('time list edits', () => {
  it('adds sorted without duplicates and caps the list', () => {
    expect(addTime(['12:00', '08:00'], '10:00')).toEqual(['08:00', '10:00', '12:00']);
    expect(addTime(['08:00'], '08:00')).toEqual(['08:00']);
    const full = Array.from({ length: 8 }, (_, i) => `1${i}:00`);
    expect(addTime(full, '23:00')).toHaveLength(8);
  });

  it('replaces and removes, keeping at least one time', () => {
    expect(replaceTime(['08:00', '12:00'], '12:00', '07:30')).toEqual(['07:30', '08:00']);
    expect(removeTime(['08:00', '12:00'], '08:00')).toEqual(['12:00']);
    expect(removeTime(['08:00'], '08:00')).toEqual(['08:00']);
  });

  it('converts between Date and HH:MM in local time', () => {
    const d = dateAtTime('07:05', new Date(2026, 11, 4, 15, 30, 12));
    expect(d.getHours()).toBe(7);
    expect(d.getSeconds()).toBe(0);
    expect(timeOfDate(d)).toBe('07:05');
  });
});
