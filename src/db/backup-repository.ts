/**
 * F8: export and restore. A restore replaces all user data in one transaction (nothing changes if
 * it fails); the installed exercise library and its media stay as they are.
 */
import { eq, inArray, notInArray } from 'drizzle-orm';

import { BACKED_UP_KEYS, BACKUP_FORMAT, BACKUP_VERSION, type Backup } from './backup-schema';
import type { Database } from './client';
import {
  cardioLog,
  dayOverride,
  equipment,
  exercise,
  exerciseOverride,
  exerciseState,
  keyValue,
  measurement,
  plate,
  reminderProfile,
  session,
  sessionExercise,
  setLog,
  weekSchedule,
} from './schema';

/** Rows per INSERT, well under SQLite's bound-variable limit. */
const BATCH = 100;

export function exportBackup(db: Database, now: number): Backup {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date(now).toISOString(),
    tables: {
      exercise: db
        .select()
        .from(exercise)
        .where(eq(exercise.source, 'custom'))
        .all() as Backup['tables']['exercise'],
      exerciseOverride: db.select().from(exerciseOverride).all(),
      exerciseState: db.select().from(exerciseState).all(),
      session: db.select().from(session).all(),
      sessionExercise: db.select().from(sessionExercise).all(),
      setLog: db.select().from(setLog).all(),
      cardioLog: db.select().from(cardioLog).all(),
      measurement: db.select().from(measurement).all(),
      reminderProfile: db.select().from(reminderProfile).all(),
      weekSchedule: db.select().from(weekSchedule).all(),
      dayOverride: db.select().from(dayOverride).all(),
      equipment: db.select().from(equipment).all(),
      plate: db.select().from(plate).all(),
      keyValue: db
        .select()
        .from(keyValue)
        .where(inArray(keyValue.key, [...BACKED_UP_KEYS]))
        .all() as Backup['tables']['keyValue'],
    },
  };
}

/** Deletes every user row (history, settings, custom exercises); keeps the library. */
export function clearUserData(db: Database): void {
  db.delete(setLog).run();
  db.delete(cardioLog).run();
  db.delete(sessionExercise).run();
  db.delete(session).run();
  db.delete(measurement).run();
  db.delete(dayOverride).run();
  db.delete(weekSchedule).run();
  db.delete(reminderProfile).run();
  db.delete(exerciseState).run();
  db.delete(exerciseOverride).run();
  db.delete(exercise).where(eq(exercise.source, 'custom')).run();
  db.delete(plate).run();
  db.delete(equipment).run();
  db.delete(keyValue)
    .where(notInArray(keyValue.key, ['starter_version', 'library_info']))
    .run();
}

function insertAll<T>(rows: readonly T[], insert: (batch: T[]) => void): void {
  for (let i = 0; i < rows.length; i += BATCH) insert(rows.slice(i, i + BATCH));
}

/** Replaces all user data with a validated backup. */
export function restoreBackup(db: Database, backup: Backup): void {
  const t = backup.tables;
  // Synchronous connection: every call below runs inside this transaction.
  db.transaction(() => {
    clearUserData(db);
    insertAll(t.exercise, (b) => db.insert(exercise).values(b).run());
    insertAll(t.exerciseOverride, (b) => db.insert(exerciseOverride).values(b).run());
    insertAll(t.exerciseState, (b) => db.insert(exerciseState).values(b).run());
    insertAll(t.session, (b) => db.insert(session).values(b).run());
    insertAll(t.sessionExercise, (b) => db.insert(sessionExercise).values(b).run());
    insertAll(t.setLog, (b) => db.insert(setLog).values(b).run());
    insertAll(t.cardioLog, (b) => db.insert(cardioLog).values(b).run());
    insertAll(t.measurement, (b) => db.insert(measurement).values(b).run());
    insertAll(t.reminderProfile, (b) => db.insert(reminderProfile).values(b).run());
    insertAll(t.weekSchedule, (b) => db.insert(weekSchedule).values(b).run());
    insertAll(t.dayOverride, (b) => db.insert(dayOverride).values(b).run());
    insertAll(t.equipment, (b) => db.insert(equipment).values(b).run());
    insertAll(t.plate, (b) => db.insert(plate).values(b).run());
    insertAll(t.keyValue, (b) => db.insert(keyValue).values(b).run());
  });
}
