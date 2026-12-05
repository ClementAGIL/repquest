import { sameRecord } from './same-record';

describe('sameRecord', () => {
  it('compares fields, nested arrays and objects by value', () => {
    expect(sameRecord({ a: 1, b: ['x'], c: null }, { a: 1, b: ['x'], c: null })).toBe(true);
    expect(sameRecord({ a: 1, b: ['x'] }, { a: 1, b: ['y'] })).toBe(false);
    expect(sameRecord({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(sameRecord(null, null)).toBe(true);
    expect(sameRecord({ a: 1 }, null)).toBe(false);
  });
});
