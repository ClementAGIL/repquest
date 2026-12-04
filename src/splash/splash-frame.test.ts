import golden from './__fixtures__/splash-frames-golden.json';
import { SHORT_END, shortToFull, SKIP_TO, splashFrame, T } from './splash-frame';

/** Rounds every number to 4 decimals, as the golden file does. Strings are compared as-is. */
function round4(value: unknown): unknown {
  // `+ 0` turns -0 into 0: JSON (the golden file) cannot store -0.
  if (typeof value === 'number') return Math.round(value * 1e4) / 1e4 + 0;
  if (Array.isArray(value)) return value.map(round4);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, round4(v)]));
  }
  return value;
}

describe('splashFrame matches the validated prototype', () => {
  it.each(golden.full.map((e) => [e.t, e.frame] as const))('full timeline at %i ms', (t, frame) => {
    expect(round4(splashFrame(t))).toEqual(round4(frame));
  });

  it.each(golden.short.map((e) => [e.s, e.fullT, e.frame] as const))(
    'short timeline at %i ms',
    (s, fullT, frame) => {
      expect(round4(shortToFull(s))).toBe(round4(fullT));
      expect(round4(splashFrame(shortToFull(s)))).toEqual(round4(frame));
    },
  );

  it('keeps the timeline constants of the spec', () => {
    expect(T.end).toBe(6500);
    expect(SHORT_END).toBe(2350);
    expect(SKIP_TO).toEqual({ full: 5700, short: 1850 });
    expect(golden.full).toHaveLength(131);
    expect(golden.short).toHaveLength(48);
  });
});
