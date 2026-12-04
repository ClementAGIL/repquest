import { dayTypeFor } from './rotation';

describe('dayTypeFor', () => {
  it('cycles upper → circuit → lower → cardio on validated days', () => {
    expect([0, 1, 2, 3, 4, 9].map(dayTypeFor)).toEqual([
      'upper',
      'circuit',
      'lower',
      'cardio',
      'upper',
      'circuit',
    ]);
  });
});
