/** Edits of a list of reminder times ("HH:MM", sorted, unique). */
import type { TimeOfDay } from './types';

export const MAX_TIMES_PER_DAY = 8;

/** Adds a time (kept sorted, without duplicates, at most MAX_TIMES_PER_DAY). */
export function addTime(times: readonly TimeOfDay[], time: TimeOfDay): TimeOfDay[] {
  if (times.includes(time) || times.length >= MAX_TIMES_PER_DAY) return [...times];
  return [...times, time].sort();
}

export function replaceTime(times: readonly TimeOfDay[], from: TimeOfDay, to: TimeOfDay) {
  return addTime(
    times.filter((t) => t !== from),
    to,
  );
}

/** Removes a time; a list never becomes empty. */
export function removeTime(times: readonly TimeOfDay[], time: TimeOfDay): TimeOfDay[] {
  return times.length > 1 ? times.filter((t) => t !== time) : [...times];
}

/** "HH:MM" of a Date in local time. */
export const timeOfDate = (d: Date): TimeOfDay =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** A Date today at the given local time (for pickers). */
export function dateAtTime(time: TimeOfDay, base: Date): Date {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(base);
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d;
}
