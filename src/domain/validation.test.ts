import { addDays } from './dates';
import { isDayValidated, shouldSuggestRaisingMinimum } from './validation';

describe('isDayValidated', () => {
  it('validates from 5 effective minutes or a complete minimum version', () => {
    expect(isDayValidated(299, 5)).toBe(false);
    expect(isDayValidated(300, 5)).toBe(true);
    expect(isDayValidated(60, 5, true)).toBe(true);
  });
});

describe('shouldSuggestRaisingMinimum', () => {
  const today = '2026-12-04';
  const history = (longDaysPerWeek: number[]) => {
    const map = new Map<string, number>();
    longDaysPerWeek.forEach((count, week) => {
      for (let d = 1; d <= count; d++) map.set(addDays(today, -(week * 7 + d)), 12);
    });
    return map;
  };

  it('suggests 10 min after 3 weeks with 5+ long days each', () => {
    expect(shouldSuggestRaisingMinimum(history([5, 6, 7]), today, 5)).toBe(true);
  });

  it('does not suggest with a weak week, too little history or an already raised minimum', () => {
    expect(shouldSuggestRaisingMinimum(history([5, 4, 7]), today, 5)).toBe(false);
    expect(shouldSuggestRaisingMinimum(history([7, 7]), today, 5)).toBe(false);
    expect(shouldSuggestRaisingMinimum(history([7, 7, 7]), today, 10)).toBe(false);
  });

  it('requires strictly more than 10 minutes', () => {
    const map = new Map<string, number>();
    for (let d = 1; d <= 21; d++) map.set(addDays(today, -d), 10);
    expect(shouldSuggestRaisingMinimum(map, today, 5)).toBe(false);
  });
});
