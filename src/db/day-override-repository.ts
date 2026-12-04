/** One-day changes of the reminder times and the time committed the evening before (F7). */
import { gte } from 'drizzle-orm';

import type { DayOverrideInput } from '@/domain/reminder-plan';
import type { IsoDate, TimeOfDay } from '@/domain/types';

import type { Database } from './client';
import { dayOverride } from './schema';

/** Overrides from `from` on (older ones no longer matter). */
export function overridesFrom(db: Database, from: IsoDate): Map<IsoDate, DayOverrideInput> {
  const rows = db.select().from(dayOverride).where(gte(dayOverride.date, from)).all();
  return new Map(rows.map((r) => [r.date, { times: r.times, committedTime: r.committedTime }]));
}

export function setCommittedTime(db: Database, date: IsoDate, time: TimeOfDay | null): void {
  db.insert(dayOverride)
    .values({ date, committedTime: time })
    .onConflictDoUpdate({ target: dayOverride.date, set: { committedTime: time } })
    .run();
}

/** Reminder times for that day only; null goes back to the weekday's profile. */
export function setDayTimes(db: Database, date: IsoDate, times: TimeOfDay[] | null): void {
  db.insert(dayOverride)
    .values({ date, times })
    .onConflictDoUpdate({ target: dayOverride.date, set: { times } })
    .run();
}
