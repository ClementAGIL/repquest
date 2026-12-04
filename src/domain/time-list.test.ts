import { formatTimeList, normaliseTime, parseTimeList } from './time-list';

describe('normaliseTime', () => {
  it.each([
    ['8:00', '08:00'],
    ['18h30', '18:30'],
    ['07.45', '07:45'],
    ['24:00', null],
    ['12:60', null],
    ['noon', null],
  ])('%s → %s', (text, expected) => {
    expect(normaliseTime(text)).toBe(expected);
  });
});

describe('parseTimeList', () => {
  it('sorts and de-duplicates', () => {
    expect(parseTimeList('18:30, 8:00 12:30;8:00')).toEqual(['08:00', '12:30', '18:30']);
  });

  it('rejects empty, invalid or too long lists', () => {
    expect(parseTimeList(' ')).toBeNull();
    expect(parseTimeList('08:00, 25:00')).toBeNull();
    expect(parseTimeList(Array.from({ length: 9 }, (_, i) => `1${i}:00`).join(','))).toBeNull();
  });

  it('round-trips with formatTimeList', () => {
    expect(formatTimeList(parseTimeList('8:00,21:00')!)).toBe('08:00, 21:00');
  });
});
