/** Figures shown on Today (streak, level, today's minutes). */
import { and, eq } from 'drizzle-orm';

import { computeStreak, type StreakState } from '@/domain/streak';
import type { IsoDate } from '@/domain/types';
import { levelFromXp, type LevelProgress } from '@/domain/xp';

import type { Database } from './client';
import { getValue } from './key-value';
import { session } from './schema';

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
