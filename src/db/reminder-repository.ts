/** Reminder profiles (sets of times) and the weekday → profile + session time schedule (F7). */
import { eq } from 'drizzle-orm';

import { DEFAULT_REMINDER_PROFILES, DEFAULT_WEEK } from '@/domain/settings';
import type { TimeOfDay, Weekday } from '@/domain/types';

import type { Database } from './client';
import { reminderProfile, weekSchedule } from './schema';

export type ReminderProfileRow = typeof reminderProfile.$inferSelect;
export type WeekScheduleRow = typeof weekSchedule.$inferSelect;

const WEEKDAYS: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6];

/** Creates the default profiles and week on first use. */
export function ensureReminderDefaults(db: Database): void {
  if (db.select({ id: reminderProfile.id }).from(reminderProfile).limit(1).all().length > 0) return;
  db.transaction((tx) => {
    tx.insert(reminderProfile)
      .values(
        DEFAULT_REMINDER_PROFILES.map(({ id, name, times }) => ({ id, name, times: [...times] })),
      )
      .run();
    tx.insert(weekSchedule)
      .values(
        WEEKDAYS.map((weekday) => {
          const profileId = DEFAULT_WEEK[weekday]!;
          const profile = DEFAULT_REMINDER_PROFILES.find((p) => p.id === profileId)!;
          return { weekday, profileId, sessionTime: profile.sessionTime };
        }),
      )
      .run();
  });
}

export const reminderProfilesQuery = (db: Database) =>
  db.select().from(reminderProfile).orderBy(reminderProfile.name);

export const weekScheduleQuery = (db: Database) =>
  db.select().from(weekSchedule).orderBy(weekSchedule.weekday);

export function saveProfileTimes(db: Database, id: string, times: TimeOfDay[]): void {
  db.update(reminderProfile).set({ times }).where(eq(reminderProfile.id, id)).run();
}

export function setDaySchedule(
  db: Database,
  weekday: Weekday,
  patch: { profileId?: string; sessionTime?: TimeOfDay | null },
): void {
  db.update(weekSchedule).set(patch).where(eq(weekSchedule.weekday, weekday)).run();
}
