/** Gathers everything the reminder plan needs from the database (R8). */
import { and, asc, count, eq, isNotNull, max } from 'drizzle-orm';

import { weekdayOf } from '@/domain/dates';
import { loadGains } from '@/domain/notification-actions';
import { computeStreak } from '@/domain/streak';
import type { DaySchedule, ReminderInput } from '@/domain/reminder-plan';
import type { IsoDate, TimeOfDay, Weekday } from '@/domain/types';
import { loadText } from '@/utils/program-labels';

import type { Database } from './client';
import { overridesFrom } from './day-override-repository';
import { emptyKgLookup, platesQuery } from './equipment-repository';
import { exerciseViews, getDayProgram } from './program-repository';
import { reminderProfilesQuery, weekScheduleQuery } from './reminder-repository';
import { exerciseState, session, sessionExercise, setLog } from './schema';
import { getSettings } from './settings-repository';
import { activeDays } from './stats-repository';

/** Reminder times and usual session time of each weekday. */
export function weekSchedules(db: Database): Record<Weekday, DaySchedule> {
  const profiles = new Map(
    reminderProfilesQuery(db)
      .all()
      .map((p) => [p.id, p.times]),
  );
  const week = {} as Record<Weekday, DaySchedule>;
  for (const row of weekScheduleQuery(db).all()) {
    week[row.weekday] = { times: profiles.get(row.profileId) ?? [], sessionTime: row.sessionTime };
  }
  for (const d of [0, 1, 2, 3, 4, 5, 6] as Weekday[]) week[d] ??= { times: [], sessionTime: null };
  return week;
}

/** The usual session time of `date` (its first reminder when none is set). */
export function usualSessionTime(db: Database, date: IsoDate): TimeOfDay {
  const day = weekSchedules(db)[weekdayOf(date)];
  return day.sessionTime ?? day.times[0] ?? '18:00';
}

function gains(db: Database): string[] {
  const rows = db
    .select({ exerciseId: sessionExercise.exerciseId, kg: setLog.doneKg })
    .from(setLog)
    .innerJoin(sessionExercise, eq(sessionExercise.id, setLog.sessionExerciseId))
    .innerJoin(session, eq(session.id, sessionExercise.sessionId))
    .where(
      and(
        eq(setLog.done, true),
        isNotNull(setLog.doneKg),
        eq(sessionExercise.isCalibration, false),
      ),
    )
    .orderBy(asc(session.startedAt))
    .all();
  const first = new Map<string, number>();
  for (const r of rows)
    if (r.kg !== null && !first.has(r.exerciseId)) first.set(r.exerciseId, r.kg);
  const defs = exerciseViews(db);
  const working = new Map(
    db
      .select()
      .from(exerciseState)
      .all()
      .map((s) => [s.exerciseId, s.workingKg]),
  );
  return loadGains(
    [...first].map(([id, kg]) => ({
      name: defs.get(id)?.name ?? id,
      firstKg: kg,
      workingKg: working.get(id) ?? null,
    })),
  );
}

/** "Bench press: 32 kg · 10 kg per side" for the first loaded exercise of today's session. */
function prepText(db: Database, today: IsoDate): string | null {
  const program = getDayProgram(db, today);
  const defs = exerciseViews(db);
  const emptyKgOf = emptyKgLookup(db);
  for (const item of program.items) {
    if (item.type !== 'exercise' || item.prescription.loadKg === null) continue;
    const def = defs.get(item.exerciseId);
    if (!def?.implement) continue;
    const load = loadText(
      item.prescription.loadKg,
      def.implement,
      emptyKgOf(def.implement),
      platesQuery(db).all(),
    );
    return `${def.name}: ${load}`;
  }
  return null;
}

export function buildReminderInput(db: Database, now: number, today: IsoDate): ReminderInput {
  const settings = getSettings(db);
  const days = activeDays(db);
  const last = db
    .select({ date: max(session.date) })
    .from(session)
    .get();
  const totalSessions = db.select({ n: count() }).from(session).get()?.n ?? 0;
  return {
    now,
    today,
    week: weekSchedules(db),
    overrides: overridesFrom(db, today),
    todayValidated: days.has(today),
    lastActiveDay: last?.date ?? null,
    message: { streak: computeStreak(days, today).current, totalSessions, gains: gains(db) },
    prep: prepText(db, today),
    nudgeEnabled: settings.nudgeEnabled,
    commitmentTime: settings.commitmentTime,
  };
}
