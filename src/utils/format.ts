/** "12 kg", "12.5 kg", "1.25 kg": no trailing zeros, dot decimal separator. */
export function formatKg(kg: number): string {
  return `${formatNumber(kg)} kg`;
}

export function formatNumber(value: number, maxDecimals = 2): string {
  return String(Number(value.toFixed(maxDecimals)));
}

/** 75 → "1:15", 5 → "0:05", 3600 → "60:00". */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Parses a user-typed decimal ("12,5" or "12.5"); null when not a finite number. */
export function parseDecimal(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(value) ? value : null;
}

/**
 * A list of positive numbers: "4, 6 8; 12.5" → [4, 6, 8, 12.5]. Commas separate values here, so
 * decimals use a dot. Null when empty or when a part is not a positive number.
 */
export function parseNumberList(text: string): number[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.length === 0) return null;
  const values = parts.map(parseDecimal);
  return values.every((v): v is number => v !== null && v > 0) ? values : null;
}

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** 0 = Sunday … 6 = Saturday. */
export const weekdayName = (weekday: number) => WEEKDAY_NAMES[weekday] ?? '';

/** Weekdays in display order, Monday first. */
export const WEEKDAYS_MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-04" → "4 Dec" (no locale lookup: same output everywhere). */
export function shortDate(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${Number(day)} ${MONTHS[Number(month) - 1] ?? ''}`;
}
