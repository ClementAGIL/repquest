import { dashOffset, DASH, quadPathLength, translateRotateScale } from './splash-geometry';

const apply = (m: number[], x: number, y: number) => [
  m[0]! * x + m[2]! * y + m[4]!,
  m[1]! * x + m[3]! * y + m[5]!,
];

describe('translateRotateScale', () => {
  it('scales, then rotates, then translates (SVG order)', () => {
    const m = translateRotateScale(10, 20, 90, 2, 3);
    const [x, y] = apply(m, 1, 1);
    // scale → (2, 3); rotate 90° → (−3, 2); translate → (7, 22)
    expect(x).toBeCloseTo(7);
    expect(y).toBeCloseTo(22);
  });
});

describe('quadPathLength', () => {
  it('measures a straight quadratic exactly', () => {
    expect(quadPathLength('M0 0Q50 0 100 0')).toBeCloseTo(100);
  });

  it('handles negatives and decimals, and is longer than the chord for a curve', () => {
    const l = quadPathLength('M-118 22.5Q-245.3 -100 -150 -207.5');
    expect(l).toBeGreaterThan(Math.hypot(32, 230));
  });
});

describe('dashOffset', () => {
  it('shows nothing at 0 and the whole path at 1', () => {
    expect(dashOffset(300, 0)).toBe(DASH);
    expect(dashOffset(300, 1)).toBe(DASH - 300);
  });
});
