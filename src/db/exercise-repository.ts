/**
 * Exercise list, selection ("in my program"), user edits and custom exercises.
 * User edits live in `exercise_override` so library re-imports never overwrite them.
 */
import { randomUUID } from 'expo-crypto';
import { and, eq } from 'drizzle-orm';

import { libraryExerciseSchema, type LibraryExercise } from '@/catalog/library-schema';
import { toExerciseRow } from '@/catalog/to-row';

import type { Database } from './client';
import { exercise, exerciseOverride, sessionExercise } from './schema';

export type OverridePatch = Partial<Omit<typeof exerciseOverride.$inferInsert, 'exerciseId'>>;
export type CustomExerciseInput = Omit<LibraryExercise, 'id' | 'media'>;

/** All exercises with the user's override (if any), alphabetically. */
export const exerciseListQuery = (db: Database) =>
  db
    .select({ exercise, override: exerciseOverride })
    .from(exercise)
    .leftJoin(exerciseOverride, eq(exerciseOverride.exerciseId, exercise.id))
    .orderBy(exercise.name);

export const exerciseByIdQuery = (db: Database, id: string) =>
  db
    .select({ exercise, override: exerciseOverride })
    .from(exercise)
    .leftJoin(exerciseOverride, eq(exerciseOverride.exerciseId, exercise.id))
    .where(eq(exercise.id, id));

export function saveOverride(db: Database, exerciseId: string, patch: OverridePatch): void {
  db.insert(exerciseOverride)
    .values({ exerciseId, ...patch })
    .onConflictDoUpdate({ target: exerciseOverride.exerciseId, set: patch })
    .run();
}

export function setSelected(db: Database, ids: readonly string[], selected: boolean): void {
  if (ids.length === 0) return;
  db.transaction((tx) => {
    for (const exerciseId of ids) {
      tx.insert(exerciseOverride)
        .values({ exerciseId, selected })
        .onConflictDoUpdate({ target: exerciseOverride.exerciseId, set: { selected } })
        .run();
    }
  });
}

/** Creates a custom exercise, already in the user's program. Returns its id. */
export function createCustomExercise(db: Database, input: CustomExerciseInput): string {
  const id = `custom-${randomUUID().slice(0, 8)}`;
  const valid = libraryExerciseSchema.parse({ ...input, id, media: null });
  db.transaction((tx) => {
    tx.insert(exercise)
      .values(toExerciseRow(valid, 'custom', 'custom', null))
      .run();
    tx.insert(exerciseOverride).values({ exerciseId: id, selected: true }).run();
  });
  return id;
}

export function updateCustomExercise(db: Database, id: string, input: CustomExerciseInput): void {
  const {
    id: _id,
    source: _source,
    ...row
  } = toExerciseRow(
    libraryExerciseSchema.parse({ ...input, id, media: null }),
    'custom',
    'custom',
    null,
  );
  db.update(exercise)
    .set(row)
    .where(and(eq(exercise.id, id), eq(exercise.source, 'custom')))
    .run();
}

/** Deletes a custom exercise that has no history; returns false when it has one. */
export function deleteCustomExercise(db: Database, id: string): boolean {
  const used = db
    .select({ id: sessionExercise.id })
    .from(sessionExercise)
    .where(eq(sessionExercise.exerciseId, id))
    .limit(1)
    .all();
  if (used.length > 0) return false;
  db.transaction((tx) => {
    tx.delete(exerciseOverride).where(eq(exerciseOverride.exerciseId, id)).run();
    tx.delete(exercise)
      .where(and(eq(exercise.id, id), eq(exercise.source, 'custom')))
      .run();
  });
  return true;
}

export function selectedIds(db: Database): string[] {
  return db
    .select({ id: exerciseOverride.exerciseId })
    .from(exerciseOverride)
    .where(eq(exerciseOverride.selected, true))
    .all()
    .map((r) => r.id);
}
