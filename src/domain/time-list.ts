/** Reminder times typed as a list ("08:00, 12:30 18:30"). */
import { isValidTime } from './reminder-plan';
import type { TimeOfDay } from './types';

export const MAX_TIMES_PER_DAY = 8;

/** "8:00" → "08:00"; null when not a valid time. */
export function normaliseTime(text: string): TimeOfDay | null {
  const m = /^(\d{1,2})[:h.](\d{2})$/.exec(text.trim());
  if (!m) return null;
  const time = `${m[1]!.padStart(2, '0')}:${m[2]}`;
  return isValidTime(time) ? time : null;
}

/** Parses a list of times (comma / space separated), sorted and de-duplicated; null if invalid. */
export function parseTimeList(text: string): TimeOfDay[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.length === 0 || parts.length > MAX_TIMES_PER_DAY) return null;
  const times = parts.map(normaliseTime);
  if (times.some((t) => t === null)) return null;
  return [...new Set(times as TimeOfDay[])].sort();
}

export const formatTimeList = (times: readonly TimeOfDay[]) => times.join(', ');
