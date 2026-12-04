/**
 * F6: the 12-week calendar (heatmap). Each day is full (validated by a full or bonus session),
 * minimum (validated by the 1-minute version only), joker (one missed day absorbed by the streak),
 * missed, today (not done yet), future, or empty (before the first session).
 */
import { addDays, dayRange, weekdayOf } from './dates';
import type { IsoDate } from './types';

export type DayStatus = 'full' | 'minimum' | 'joker' | 'missed' | 'today' | 'future' | 'empty';

export interface CalendarInput {
  today: IsoDate;
  weeks: number;
  /** Days validated by at least one full or bonus session. */
  fullDays: ReadonlySet<IsoDate>;
  /** Days validated (any session, minimum included). */
  activeDays: ReadonlySet<IsoDate>;
}

export interface CalendarDay {
  date: IsoDate;
  status: DayStatus;
}

/** Monday of the week of `day`. */
export const mondayOf = (day: IsoDate): IsoDate => addDays(day, -((weekdayOf(day) + 6) % 7));

function statusOf(day: IsoDate, input: CalendarInput, first: IsoDate | undefined): DayStatus {
  const { today, activeDays } = input;
  if (day > today) return 'future';
  if (activeDays.has(day)) return input.fullDays.has(day) ? 'full' : 'minimum';
  if (day === today) return 'today';
  if (!first || day < first) return 'empty';
  const before = activeDays.has(addDays(day, -1));
  const next = addDays(day, 1);
  // A lone missed day keeps the streak: the next day was done, or it is today and still open.
  const after = activeDays.has(next) || next === today;
  return before && after ? 'joker' : 'missed';
}

/** Weeks (Monday first, oldest first) ending with the week of `today`. */
export function calendarWeeks(input: CalendarInput): CalendarDay[][] {
  const start = addDays(mondayOf(input.today), -7 * (input.weeks - 1));
  const first = [...input.activeDays].sort()[0];
  const days = dayRange(start, addDays(start, 7 * input.weeks - 1));
  const weeks: CalendarDay[][] = [];
  days.forEach((date, i) => {
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1]!.push({ date, status: statusOf(date, input, first) });
  });
  return weeks;
}

/** Effective minutes of each of the last `weeks` weeks (oldest first). */
export function minutesPerWeek(
  sessions: readonly { date: IsoDate; effectiveSeconds: number }[],
  today: IsoDate,
  weeks: number,
): { weekStart: IsoDate; minutes: number }[] {
  const start = addDays(mondayOf(today), -7 * (weeks - 1));
  const out = Array.from({ length: weeks }, (_, i) => ({
    weekStart: addDays(start, 7 * i),
    seconds: 0,
  }));
  for (const s of sessions) {
    const index = out.findIndex((w) => s.date >= w.weekStart && s.date < addDays(w.weekStart, 7));
    if (index !== -1) out[index]!.seconds += s.effectiveSeconds;
  }
  return out.map((w) => ({ weekStart: w.weekStart, minutes: Math.round(w.seconds / 60) }));
}
