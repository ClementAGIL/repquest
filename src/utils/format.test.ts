import {
  formatDuration,
  formatKg,
  formatNumber,
  parseDecimal,
  parseNumberList,
  shortDate,
} from './format';

describe('format', () => {
  it('formats kilograms without trailing zeros', () => {
    expect(formatKg(12)).toBe('12 kg');
    expect(formatKg(12.5)).toBe('12.5 kg');
    expect(formatKg(1.25)).toBe('1.25 kg');
    expect(formatNumber(0.1 + 0.2)).toBe('0.3');
  });

  it('formats durations as m:ss', () => {
    expect(formatDuration(75)).toBe('1:15');
    expect(formatDuration(5)).toBe('0:05');
    expect(formatDuration(-3)).toBe('0:00');
  });

  it('parses comma or dot decimals', () => {
    expect(parseDecimal('12,5')).toBe(12.5);
    expect(parseDecimal(' 8 ')).toBe(8);
    expect(parseDecimal('')).toBeNull();
    expect(parseDecimal('abc')).toBeNull();
  });
});

describe('parseNumberList', () => {
  it('splits on commas, semicolons and spaces', () => {
    expect(parseNumberList('4, 6 8;12.5')).toEqual([4, 6, 8, 12.5]);
  });

  it('rejects empty lists, zero and text', () => {
    expect(parseNumberList(' ')).toBeNull();
    expect(parseNumberList('4, 0')).toBeNull();
    expect(parseNumberList('4, six')).toBeNull();
  });
});

describe('shortDate', () => {
  it('shows the day and the month', () => {
    expect(shortDate('2026-12-04')).toBe('4 Dec');
    expect(shortDate('2027-01-31')).toBe('31 Jan');
  });
});
