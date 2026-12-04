/** Figures of the Progress tab (F6): calendar, totals, weekly minutes, badges, exercise history. */
import { and, asc, desc, eq, sql } from 'drizzle-orm';

import { badges, type Badge } from '@/domain/badges';
import { calendarWeeks, minutesPerWeek, type CalendarDay } from '@/domain/calendar';
import type { HistorySet } from '@/domain/exercise-history';
import { computeStreak, type StreakState } from '@/domain/streak';
import type { IsoDate } from '@/domain/types';
import { levelFromXp, type LevelProgress } from '@/domain/xp';

import type { Database } from './client';
import { exerciseViews } from './program-repository';
import { cardioLog, session, sessionExercise, setLog } from './schema';
import { activeDays, loadProgress, totalXp } from './stats-repository';

export const CALENDAR_WEEKS = 12;
export const CHART_WEEKS = 8;

export interface ProgressOverview {
  streak: StreakState;
  level: LevelProgress;
  totalXp: number;
  totalSessions: number;
  totalMinutes: number;
  calendar: CalendarDay[][];
  weeks: { weekStart: IsoDate; minutes: number }[];
  badges: Badge[];
}

export function progressOverview(db: Database, today: IsoDate): ProgressOverview {
  const sessions = db
    .select({
      date: session.date,
      effectiveSeconds: session.effectiveSeconds,
      validated: session.validated,
      minimal: session.minimal,
    })
    .from(session)
    .all();
  const active = activeDays(db);
  const fullDays = new Set(sessions.filter((s) => s.validated && !s.minimal).map((s) => s.date));
  const streak = computeStreak(active, today);
  const xp = totalXp(db);
  const level = levelFromXp(xp);
  const totalMinutes = Math.round(sessions.reduce((sum, s) => sum + s.effectiveSeconds, 0) / 60);
  const gains = loadProgress(db).map((r) =>
    r.firstKg !== null && r.workingKg !== null ? r.workingKg - r.firstKg : 0,
  );
  const intervals = db
    .select({ id: cardioLog.sessionExerciseId })
    .from(cardioLog)
    .where(eq(cardioLog.mode, 'intervals'))
    .limit(1)
    .all();
  return {
    streak,
    level,
    totalXp: xp,
    totalSessions: sessions.length,
    totalMinutes,
    calendar: calendarWeeks({ today, weeks: CALENDAR_WEEKS, fullDays, activeDays: active }),
    weeks: minutesPerWeek(sessions, today, CHART_WEEKS),
    badges: badges({
      totalSessions: sessions.length,
      bestStreak: streak.best,
      level: level.level,
      maxGainKg: Math.max(0, ...gains),
      intervalsDone: intervals.length > 0,
      totalMinutes,
    }),
  };
}

/** Exercises done at least once, most recent first. */
export function trainedExercises(
  db: Database,
): { id: string; name: string; sessions: number; lastDate: IsoDate }[] {
  const rows = db
    .select({
      id: sessionExercise.exerciseId,
      sessions: sql<number>`count(distinct ${session.id})`,
      lastDate: sql<string>`max(${session.date})`,
    })
    .from(sessionExercise)
    .innerJoin(session, eq(session.id, sessionExercise.sessionId))
    .innerJoin(setLog, and(eq(setLog.sessionExerciseId, sessionExercise.id), eq(setLog.done, true)))
    .groupBy(sessionExercise.exerciseId)
    .orderBy(desc(sql`max(${session.date})`))
    .all();
  const defs = exerciseViews(db);
  return rows.map((r) => ({ ...r, name: defs.get(r.id)?.name ?? r.id }));
}

/** Done sets of one exercise, oldest first. */
export function exerciseSets(db: Database, exerciseId: string): HistorySet[] {
  return db
    .select({
      sessionId: session.id,
      date: session.date,
      doneReps: setLog.doneReps,
      doneKg: setLog.doneKg,
      doneSeconds: setLog.doneSeconds,
    })
    .from(setLog)
    .innerJoin(sessionExercise, eq(sessionExercise.id, setLog.sessionExerciseId))
    .innerJoin(session, eq(session.id, sessionExercise.sessionId))
    .where(and(eq(sessionExercise.exerciseId, exerciseId), eq(setLog.done, true)))
    .orderBy(asc(session.startedAt), asc(setLog.index))
    .all();
}
