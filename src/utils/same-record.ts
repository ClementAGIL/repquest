/**
 * Field-by-field equality of two flat records (nested arrays / objects compared by value). Used to
 * keep the same object across query re-runs, so memoised list rows only re-render when changed.
 */
export function sameRecord(a: object | null, b: object | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const ra = a as Record<string, unknown>;
  const rb = b as Record<string, unknown>;
  const keys = Object.keys(ra);
  if (keys.length !== Object.keys(rb).length) return false;
  return keys.every((k) => {
    const x = ra[k];
    const y = rb[k];
    if (x === y) return true;
    if (typeof x !== 'object' || typeof y !== 'object' || x === null || y === null) return false;
    return JSON.stringify(x) === JSON.stringify(y);
  });
}
