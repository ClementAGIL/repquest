/** Past sessions for Progress: the list, then one session with its exercises and sets. */
import { and, asc, count, desc, eq, gt, inArray, type SQL } from 'drizzle-orm';

import type { DayType, Feeling, IsoDate } from '@/domain/types';
import type { CardioLogText, DoneSet } from '@/utils/session-labels';

import type { Database } from './client';
import { exerciseViews } from './program-repository';
import { cardioLog, session, sessionExercise, setLog } from './schema';

export interface SessionSummary {
  id: string;
  date: IsoDate;
  dayType: DayType;
  effectiveSeconds: number;
  validated: boolean;
  minimal: boolean;
  bonus: boolean;
  exercises: number;
}

function summaries(db: Database, where?: SQL) {
  return db
    .select({
      id: session.id,
      date: session.date,
      dayType: session.dayType,
      effectiveSeconds: session.effectiveSeconds,
      validated: session.validated,
      minimal: session.minimal,
      bonus: session.bonus,
    })
    .from(session)
    .where(and(gt(session.effectiveSeconds, 0), where))
    .orderBy(desc(session.startedAt));
}

/** Adds how many exercises each session holds. */
function withCounts(db: Database, rows: Omit<SessionSummary, 'exercises'>[]): SessionSummary[] {
  if (rows.length === 0) return [];
  const counts = new Map(
    db
      .select({ id: sessionExercise.sessionId, n: count() })
      .from(sessionExercise)
      .where(
        inArray(
          sessionExercise.sessionId,
          rows.map((r) => r.id),
        ),
      )
      .groupBy(sessionExercise.sessionId)
      .all()
      .map((r) => [r.id, r.n]),
  );
  return rows.map((r) => ({ ...r, exercises: counts.get(r.id) ?? 0 }));
}

/** Sessions with some effective time, newest first. */
export function sessionList(db: Database, limit?: number): SessionSummary[] {
  const query = summaries(db);
  return withCounts(db, limit === undefined ? query.all() : query.limit(limit).all());
}

export interface SessionExerciseDetail {
  id: string;
  exerciseId: string;
  name: string;
  feeling: Feeling | null;
  isCalibration: boolean;
  sets: DoneSet[];
  cardio: CardioLogText | null;
}

/** One session and what was done in it, in the order of the session. */
export function sessionDetail(
  db: Database,
  id: string,
): { summary: SessionSummary; exercises: SessionExerciseDetail[] } | null {
  const row = summaries(db, eq(session.id, id)).get();
  if (!row) return null;
  const summary = withCounts(db, [row])[0]!;
  const items = db
    .select()
    .from(sessionExercise)
    .where(eq(sessionExercise.sessionId, id))
    .orderBy(asc(sessionExercise.order))
    .all();
  const ids = items.map((i) => i.id);
  const sets = ids.length
    ? db
        .select()
        .from(setLog)
        .where(inArray(setLog.sessionExerciseId, ids))
        .orderBy(asc(setLog.index))
        .all()
        .filter((s) => s.done)
    : [];
  const cardio = new Map(
    (ids.length
      ? db.select().from(cardioLog).where(inArray(cardioLog.sessionExerciseId, ids)).all()
      : []
    ).map((c) => [c.sessionExerciseId, c]),
  );
  const defs = exerciseViews(db);
  return {
    summary,
    exercises: items.map((i) => ({
      id: i.id,
      exerciseId: i.exerciseId,
      name: defs.get(i.exerciseId)?.name ?? i.exerciseId,
      feeling: i.feeling,
      isCalibration: i.isCalibration,
      sets: sets.filter((s) => s.sessionExerciseId === i.id),
      cardio: cardio.get(i.id) ?? null,
    })),
  };
}
