/**
 * R4 / R7: validating the day and reviewing the daily minimum.
 * 5 effective minutes (effort + rest, pauses excluded) validate the day, or a complete minimum
 * version. The minimum never rises by itself: the app may only SUGGEST raising it.
 */
import { addDays } from './dates';
import type { IsoDate } from './types';

export const DEFAULT_MIN_DAILY_MINUTES = 5;
export const RAISED_MIN_DAILY_MINUTES = 10;

export function isDayValidated(
  effectiveSeconds: number,
  minDailyMinutes: number,
  minimalCompleted = false,
): boolean {
  return minimalCompleted || effectiveSeconds >= minDailyMinutes * 60;
}

/**
 * Suggest raising the minimum to 10 min when, in each of the last 3 weeks, at least 5 days out
 * of 7 went beyond 10 minutes. Needs 3 full weeks of history before `today`.
 */
export function shouldSuggestRaisingMinimum(
  minutesByDay: ReadonlyMap<IsoDate, number>,
  today: IsoDate,
  currentMinimum: number,
): boolean {
  if (currentMinimum >= RAISED_MIN_DAILY_MINUTES) return false;
  for (let week = 0; week < 3; week++) {
    let longDays = 0;
    for (let d = 1; d <= 7; d++) {
      const day = addDays(today, -(week * 7 + d));
      if ((minutesByDay.get(day) ?? 0) > RAISED_MIN_DAILY_MINUTES) longDays += 1;
    }
    if (longDays < 5) return false;
  }
  return true;
}
