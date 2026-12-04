import { slugify } from './slugify';

describe('slugify', () => {
  it('keeps ASCII letters and digits only', () => {
    expect(slugify('Bench Press (incline)')).toBe('bench-press-incline');
    expect(slugify('  Développé   couché ')).toBe('developpe-couche');
    expect(slugify('Pull-up bar', '_')).toBe('pull_up_bar');
    expect(slugify('***')).toBe('');
  });
});
