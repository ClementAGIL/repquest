import { dayTypeFor, ROTATION } from './rotation';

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
