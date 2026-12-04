/**
 * Local calendar-day helpers. Day arithmetic goes through local NOON so that daylight-saving
 * changes (23 h / 25 h days) never shift a date.
 */
import type { IsoDate, Weekday } from './types';

const pad = (n: number) => String(n).padStart(2, '0');
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

/** Local calendar day of an instant (Date or epoch ms). */
export function toIsoDate(at: Date | number): IsoDate {
  const d = typeof at === 'number' ? new Date(at) : at;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Local noon of a calendar day. Throws on a malformed date. */
export function noonOf(iso: IsoDate): Date {
  const m = ISO_DATE.exec(iso);
  if (!m) throw new Error(`Invalid ISO date: ${iso}`);
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  if (toIsoDate(d) !== iso) throw new Error(`Invalid ISO date: ${iso}`);
  return d;
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const d = noonOf(iso);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((noonOf(to).getTime() - noonOf(from).getTime()) / DAY_MS);
}

export function weekdayOf(iso: IsoDate): Weekday {
  return noonOf(iso).getDay() as Weekday;
}

/** Inclusive list of days from `from` to `to`. Empty when `to` is before `from`. */
export function dayRange(from: IsoDate, to: IsoDate): IsoDate[] {
  const n = daysBetween(from, to);
  return Array.from({ length: Math.max(0, n + 1) }, (_, i) => addDays(from, i));
}
