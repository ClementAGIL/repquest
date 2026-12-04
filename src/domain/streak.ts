/**
 * R6: day streak. A day counts when it has at least one session (minimum version included).
 * A single missed day is absorbed (joker); two missed days in a row reset the streak.
 * Today, while not done, breaks nothing before midnight.
 */
import { addDays, dayRange } from './dates';
import type { IsoDate } from './types';

export interface StreakState {
  /** Active days in the current run (joker days are not counted). */
  current: number;
  best: number;
  todayDone: boolean;
  /** Yesterday was missed and today is not done yet: one more miss resets the streak. */
  critical: boolean;
}

export function computeStreak(activeDays: ReadonlySet<IsoDate>, today: IsoDate): StreakState {
  const todayDone = activeDays.has(today);
  const first = [...activeDays].filter((d) => d <= today).sort()[0];
  if (!first) return { current: 0, best: 0, todayDone, critical: false };

  let current = 0;
  let best = 0;
  let missedInARow = 0;
  // Days before today are final; today only counts once done.
  for (const day of dayRange(first, addDays(today, -1))) {
    if (activeDays.has(day)) {
      current += 1;
      missedInARow = 0;
    } else {
      missedInARow += 1;
      if (missedInARow >= 2) current = 0;
    }
    best = Math.max(best, current);
  }
  if (todayDone) {
    current += 1;
    best = Math.max(best, current);
  }
  const critical = !todayDone && missedInARow === 1 && current > 0;
  return { current, best, todayDone, critical };
}
