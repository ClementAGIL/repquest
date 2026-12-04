import { hashString, seededRandom, shuffled } from './random';

describe('random', () => {
  it('is deterministic for a seed', () => {
    const a = seededRandom(hashString('2026-12-04#12'));
    const b = seededRandom(hashString('2026-12-04#12'));
    const seqA = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(seqA);
    expect(seqA.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('differs between seeds', () => {
    expect(seededRandom(hashString('a'))()).not.toBe(seededRandom(hashString('b'))());
  });

  it('shuffles without losing items or mutating the input', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffled(input, seededRandom(42));
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});
