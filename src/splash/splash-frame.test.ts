import golden from './__fixtures__/splash-frames-golden.json';
import { SHORT, SHORT_END, shortToFull, SKIP_TO, splashFrame, T } from './splash-frame';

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

  it('keeps the timeline constants of the spec', () => {
    expect(T.end).toBe(6500);
    expect(SKIP_TO.full).toBe(5700);
    expect(golden.full).toHaveLength(131);
  });
});

/** A frame as seen: numbers inside strings rounded, invisible sweat drops ignored. */
function seen(t: number): unknown {
  const frame = splashFrame(t) as { sweat?: { opacity: number }[] };
  const visible = {
    ...frame,
    sweat: frame.sweat?.map((d) => (d.opacity > 0 ? d : { opacity: 0 })),
  };
  return JSON.parse(
    JSON.stringify(visible, (_, v: unknown) =>
      typeof v === 'number'
        ? Math.round(v * 10) / 10 + 0
        : typeof v === 'string'
          ? v.replace(/-?\d+\.\d+/g, (n) => `${Math.round(Number(n) * 10) / 10}`)
          : v,
    ),
  );
}

const equal = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);

describe('short timeline (re-cut for smoothness)', () => {
  it('starts with the bar in place, ends on the full ending and skips to the final pose', () => {
    expect(shortToFull(0)).toBe(T.plates[3][2]);
    expect(shortToFull(SHORT_END)).toBe(T.end);
    expect(shortToFull(SKIP_TO.short)).toBe(SKIP_TO.full);
  });

  it('only jumps between identical pictures', () => {
    for (let i = 1; i < SHORT.length; i++) {
      const [a, fa] = SHORT[i - 1]!;
      const [b, fb] = SHORT[i]!;
      if (a === b) expect(seen(fb)).toEqual(seen(fa));
    }
  });

  it('never plays a moving part faster than 2.2 times the full version', () => {
    for (let i = 1; i < SHORT.length; i++) {
      const [a, fa] = SHORT[i - 1]!;
      const [b, fb] = SHORT[i]!;
      const still = [fa, (fa + fb) / 2, fb].every((t) => equal(seen(t), seen(fa)));
      if (b > a && !still) expect(Math.abs(fb - fa) / (b - a)).toBeLessThanOrEqual(2.2);
    }
  });
});
