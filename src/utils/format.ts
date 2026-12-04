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
