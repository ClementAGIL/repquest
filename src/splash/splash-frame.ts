// RepQuest splash: pure frame function. Source of truth ported 1:1 from the reference prototype.
// DO NOT change any constant or formula (see docs/SPLASH-SPEC.md). Only 'worklet' directives and
// non-null assertions required by `noUncheckedIndexedAccess` were added to the reference file.
// Exception, decided with the user (2026-12-05): the SHORT timeline below was re-cut for
// smoothness; the frame function and the full timeline are unchanged.
// Units are SVG units in a 600-wide stage centred on (0, 0). Time t is in ms on the FULL timeline.

export const C = {
  OR: '#FF6B2C',
  ST: '#C9CED6',
  GR: '#8A909A',
  DK: '#16181D',
  LT: '#FFB347',
  AR: '#D9531E',
  SW: '#A9D4FF',
  SHADOW: '#0B0C0F',
  TX: '#EEF0F3',
} as const;
export const Y = 62.5;

export const T = {
  barIn: [0, 400],
  plates: [
    ['pR1', 400, 650, 1],
    ['pL1', 600, 850, -1],
    ['pR2', 800, 1050, 1],
    ['pL2', 1000, 1250, -1],
  ] as const,
  sun: [1250, 1750],
  yawn: [1480, 1820],
  eyes: [1800, 1960],
  blink: [2040, 2160],
  grab: [2160, 2400],
  rep1: [2400, 3150],
  rep2: [3150, 4000],
  sweat: [3350, 3650],
  release: [4000, 4200],
  wipe: [4250, 4900],
  wink: [4950, 5300],
  rays: [5030, 5400],
  name: [5250, 5550],
  tag: [5400, 5700],
  out: [6100, 6500],
  end: 6500,
} as const;

// Short version: [shortMs, fullMs] pairs, piecewise linear. Equal shortMs = instant jump, only
// between identical poses (no sweat flash). At most 2.2× the full speed. After the first rep the
// grab plays backwards (arms let go of the bar), then the wink, name and tagline follow.
export const SHORT: readonly (readonly [number, number])[] = [
  [0, 1250],
  [350, 1750],
  [500, 1960],
  [720, 2400],
  [1270, 3150],
  [1270, 2400],
  [1420, 2160],
  [1420, 4900],
  [1770, 5400],
  [2020, 5700],
  [2120, 6100],
  [2520, 6500],
];
export const SHORT_END = 2520;
// Tap to skip: jump to the final pose with name and tagline (full / short clocks).
export const SKIP_TO = { full: 5700, short: 2020 } as const;

export function shortToFull(s: number): number {
  'worklet';
  for (let i = 0; i < SHORT.length - 1; i++) {
    const [a, fa] = SHORT[i]!;
    const [b, fb] = SHORT[i + 1]!;
    if (s < b && b > a) return fa + ((fb - fa) * (s - a)) / (b - a);
  }
  return SHORT[SHORT.length - 1]![1];
}

const cl = (x: number) => {
  'worklet';
  return x < 0 ? 0 : x > 1 ? 1 : x;
};
const seg = (t: number, r: readonly [number, number] | readonly number[]) => {
  'worklet';
  return cl((t - r[0]!) / (r[1]! - r[0]!));
};
const segAB = (t: number, a: number, b: number) => {
  'worklet';
  return cl((t - a) / (b - a));
};
export const eOut = (x: number) => {
  'worklet';
  return 1 - (1 - x) ** 3;
};
export const eInOut = (x: number) => {
  'worklet';
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
export const eBack = (x: number) => {
  'worklet';
  const c = 1.70158,
    c3 = c + 1;
  return 1 + c3 * (x - 1) ** 3 + c * (x - 1) ** 2;
};

// One press: up 38 % of the window, hold `hold`, then down.
const lift = (t: number, a: number, b: number, hold: number) => {
  'worklet';
  const u = segAB(t, a, b);
  if (u <= 0 || u >= 1) return 0;
  const up = 0.38,
    h2 = up + hold;
  return u < up ? eInOut(u / up) : u < h2 ? 1 : 1 - eInOut((u - h2) / (1 - h2));
};
const H = (t: number) => {
  'worklet';
  return lift(t, T.rep1[0], T.rep1[1], 0.18) + lift(t, T.rep2[0], T.rep2[1], 0.26);
};

export type EyeMode = 'sleep' | 'open' | 'effort' | 'happy';
export type MouthMode = 'smile' | 'yawn' | 'grim' | 'phew';

export interface Frame {
  plates: Record<'pR1' | 'pL1' | 'pR2' | 'pL2', { x: number; visible: boolean }>;
  bar: { x: number; y: number; sag: number }; // barG translate; bar path uses sag
  shadow: { opacity: number; rx: number };
  sun: { y: number; rot: number; sx: number; sy: number };
  eyes: { L: { mode: EyeMode; ry: number }; R: { mode: EyeMode; ry: number } };
  blush: number;
  mouth: { mode: MouthMode; d: string; yawnRy: number };
  armL: { d: string; progress: number; hand: { x: number; y: number; visible: boolean } };
  armR: { d: string; progress: number; hand: { x: number; y: number; visible: boolean } };
  sweat: { opacity: number; dy: number }[]; // 3 drops
  rays: { y1: number; y2: number; visible: boolean }[]; // 3 rays
  spark: { x: number; y: number; scale: number; visible: boolean };
  name: { opacity: number; dy: number }; // "RepQuest"
  tagline: { opacity: number; dy: number }; // "for a better you"
  out: number; // 0..1 transition to Today
}

export function splashFrame(t: number, showToday = true): Frame {
  'worklet';
  const bIn = eBack(seg(t, T.barIn));
  let shake = 0,
    dip = 0;
  const plates = {} as Frame['plates'];
  for (const [id, a, b, side] of T.plates) {
    const p = segAB(t, a, b),
      e = eOut(p);
    plates[id] = { x: (1 - e) * side * 380, visible: p > 0 };
    if (t > b) {
      const k = t - b,
        amp = Math.exp(-k / 70);
      shake += Math.sin(k / 16) * 4 * side * amp;
      dip += 6 * amp * Math.abs(Math.sin(k / 22));
    }
  }
  const h = H(t),
    v = ((H(t + 8) - H(t - 8)) / 16) * 100;
  const r2 = t >= T.rep2[0] && t < T.rep2[1];
  const top = h > 0.97 ? 1 : 0;
  const trem = top * Math.sin(t / 13) * (r2 ? 3.5 : 1.8);
  const sag = Math.max(-16, Math.min(16, v * 7));
  const barY = (1 - bIn) * 560 - 270 * h + dip + trem;
  const bar = { x: shake + trem * 0.4, y: barY, sag };
  const shadow = { opacity: 0.6 * segAB(t, 200, 400), rx: 230 - 40 * h };

  const rise = eOut(seg(t, T.sun)),
    yw = Math.sin(Math.PI * seg(t, T.yawn));
  const effort = Math.min(1, h * (r2 ? 2.2 : 1.6));
  const sunY = Y + (1 - rise) * 175 + 4 * effort * Math.abs(Math.sin(t / 40)) * top;
  const sx = 1 - 0.04 * yw + 0.04 * effort,
    sy = 1 + 0.06 * yw - 0.05 * effort;
  const wk = Math.sin(Math.PI * seg(t, T.wink)),
    wp = seg(t, T.wipe);
  const sun = { y: sunY, rot: 6 * wk, sx, sy };

  let o = eInOut(seg(t, T.eyes));
  o *= 1 - Math.sin(Math.PI * seg(t, T.blink));
  const relief = wp > 0.25 && wp < 0.85;
  const mode: EyeMode =
    t < T.eyes[0] + 40 ? 'sleep' : effort > 0.45 ? 'effort' : relief ? 'happy' : 'open';
  const oR = o * (1 - wk);
  const eye = (side: 'L' | 'R', oo: number) => {
    'worklet';
    const m: EyeMode =
      mode === 'open' && oo < 0.12 ? (side === 'R' && wk > 0.3 ? 'happy' : 'sleep') : mode;
    return { mode: m, ry: 17 * Math.max(oo, 0.01) };
  };
  const eyes = { L: eye('L', o), R: eye('R', oR) };
  const blush = 0.55 + 0.4 * effort;

  const smile = t < T.eyes[0] ? 0.25 : 0.9 + 0.5 * wk;
  const mouthD = `M${-22 - 6 * wk} -38q${22 + 6 * wk} ${16 * smile} ${44 + 12 * wk} 0`;
  const mm: MouthMode = yw > 0.08 ? 'yawn' : effort > 0.45 ? 'grim' : relief ? 'phew' : 'smile';
  const mouth = { mode: mm, d: mouthD, yawnRy: 16 * yw };

  const hy = Y + barY,
    cy = sunY;
  const arm = eOut(seg(t, T.grab)) * (1 - seg(t, T.release));
  const mkArm = (s: -1 | 1) => {
    'worklet';
    const x0 = s * 118 * sx,
      y0 = cy - 40,
      x1 = s * 150 + shake,
      y1 = hy;
    const midY = (y0 + y1) / 2,
      bow = s * (205 + 40 * h);
    return {
      d: `M${x0} ${y0}Q${bow} ${midY + 10} ${x1} ${y1}`,
      progress: arm,
      hand: { x: x1, y: y1, visible: arm > 0.92 },
    };
  };
  const armL = mkArm(-1);
  let armR = mkArm(1);

  let hx: number | null = null;
  if (wp > 0 && wp < 1) {
    const reach = wp < 0.3 ? eOut(wp / 0.3) : wp < 0.75 ? 1 : 1 - eInOut((wp - 0.75) / 0.25);
    hx = wp < 0.3 ? -75 : wp < 0.75 ? -75 + 165 * eInOut((wp - 0.3) / 0.45) : 90;
    const hyy = cy - 122,
      x0 = 118 * sx,
      y0 = cy - 40;
    armR = {
      d: `M${x0} ${y0}Q${x0 + 70} ${hyy - 70} ${hx} ${hyy}`,
      progress: reach,
      hand: { x: hx, y: hyy, visible: reach > 0.92 },
    };
  }

  const sweat = (
    [
      [-72, 0],
      [36, 1],
      [92, 2],
    ] as const
  ).map(([x, i]) => {
    const a = segAB(t, T.sweat[0] + i * 90, T.sweat[0] + i * 90 + 200);
    const gone = (wp >= 0.3 && (wp >= 0.75 || (hx !== null && hx > x))) || wp >= 1;
    return { opacity: gone ? 0 : a, dy: 6 * a * Math.sin(t / 120 + i) };
  });

  const rays = [0, 1, 2].map((i) => {
    const q = segAB(t, T.rays[0] + i * 70, T.rays[0] + i * 70 + 260),
      p = q > 0 ? eBack(q) : 0;
    return { y1: Y - 180 + 20 * (1 - p), y2: Y - 180 - 45 * p, visible: q > 0 };
  });

  const sp = Math.sin(Math.PI * segAB(t, T.wink[0] + 80, T.wink[0] + 380));
  const spark = { x: 110, y: sunY - 130, scale: sp, visible: sp > 0.02 };
  const pn = eOut(seg(t, T.name)),
    pt = eOut(seg(t, T.tag));
  const name = { opacity: pn, dy: 24 * (1 - pn) };
  const tagline = { opacity: pt, dy: 24 * (1 - pt) };
  const out = showToday ? eInOut(seg(t, T.out)) : 0;

  return {
    plates,
    bar,
    shadow,
    sun,
    eyes,
    blush,
    mouth,
    armL,
    armR,
    sweat,
    rays,
    spark,
    name,
    tagline,
    out,
  };
}
