/** Figures shown on Today (streak, level, today's minutes). */
import { and, asc, eq, isNotNull } from 'drizzle-orm';

import { computeStreak, type StreakState } from '@/domain/streak';
import type { IsoDate } from '@/domain/types';
import { levelFromXp, type LevelProgress } from '@/domain/xp';

import type { Database } from './client';
import { getValue } from './key-value';
import { exerciseViews } from './program-repository';
import { exerciseState, session, sessionExercise, setLog } from './schema';

/** Days with a validated session (full, bonus or completed minimum version). */
export function activeDays(db: Database): Set<IsoDate> {
  return new Set(
    db
      .selectDistinct({ date: session.date })
      .from(session)
      .where(eq(session.validated, true))
      .all()
      .map((r) => r.date),
  );
}

/** A validated full session (not minimal, not bonus) already exists on `date`. */
export function fullDayEarned(db: Database, date: IsoDate): boolean {
  const full = and(
    eq(session.date, date),
    eq(session.validated, true),
    eq(session.minimal, false),
    eq(session.bonus, false),
  );
  return db.select({ id: session.id }).from(session).where(full).limit(1).all().length > 0;
}

export const totalXp = (db: Database) => getValue<number>(db, 'xp_total') ?? 0;

export interface TodayStats {
  streak: StreakState;
  level: LevelProgress;
  totalXp: number;
  /** Effective seconds of today's sessions. */
  todaySeconds: number;
}

export function todayStats(db: Database, today: IsoDate): TodayStats {
  const sessions = db.select().from(session).where(eq(session.date, today)).all();
  const xp = totalXp(db);
  return {
    streak: computeStreak(activeDays(db), today),
    level: levelFromXp(xp),
    totalXp: xp,
    todaySeconds: sessions.reduce((sum, s) => sum + s.effectiveSeconds, 0),
  };
}

/** Per exercise: its first working load (calibration sets excluded) and the current one. */
export function loadProgress(
  db: Database,
): { exerciseId: string; name: string; firstKg: number | null; workingKg: number | null }[] {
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
  for (const r of rows) {
    if (r.kg !== null && !first.has(r.exerciseId)) first.set(r.exerciseId, r.kg);
  }
  const defs = exerciseViews(db);
  const working = new Map(
    db
      .select()
      .from(exerciseState)
      .all()
      .map((st) => [st.exerciseId, st.workingKg]),
  );
  return [...first].map(([exerciseId, kg]) => ({
    exerciseId,
    name: defs.get(exerciseId)?.name ?? exerciseId,
    firstKg: kg,
    workingKg: working.get(exerciseId) ?? null,
  }));
}
