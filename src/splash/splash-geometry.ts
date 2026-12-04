/**
 * Geometry helpers for rendering splash frames with react-native-svg on the UI thread.
 * Transforms go through the native `matrix` prop ([a, b, c, d, e, f]), which Fabric applies
 * without JS-side parsing.
 */
export type Matrix = [number, number, number, number, number, number];

export function translate(x: number, y: number): Matrix {
  'worklet';
  return [1, 0, 0, 1, x, y];
}

/** translate(x, y) scale(s). */
export function translateScale(x: number, y: number, s: number): Matrix {
  'worklet';
  return [s, 0, 0, s, x, y];
}

/** translate(x, y) rotate(deg) scale(sx, sy), applied in that order (SVG semantics). */
export function translateRotateScale(
  x: number,
  y: number,
  deg: number,
  sx: number,
  sy: number,
): Matrix {
  'worklet';
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return [cos * sx, sin * sx, -sin * sy, cos * sy, x, y];
}

const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;

/** Length of `M x0 y0 Q cx cy x1 y1` approximated with 24 segments (as the spec asks). */
export function quadPathLength(d: string): number {
  'worklet';
  const n = (d.match(NUMBER) ?? []).map(Number);
  if (n.length < 6) return 0;
  const [x0, y0, cx, cy, x1, y1] = n as [number, number, number, number, number, number];
  let length = 0;
  let px = x0;
  let py = y0;
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    length += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return length;
}

/**
 * Dash pattern drawing the first `progress` of a path of length `length`: a fixed dash array
 * `[DASH, DASH]` (DASH ≥ length) with this offset renders like `[L, L]` / `L × (1 − progress)`.
 */
export const DASH = 4000;
export function dashOffset(length: number, progress: number): number {
  'worklet';
  return DASH - length * progress;
}
