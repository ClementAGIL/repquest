/**
 * Catalogue writes: starter seeding and library imports. Each runs in ONE transaction so an
 * interrupted import leaves the previous catalogue intact.
 */
import { and, eq, getTableColumns, inArray, sql } from 'drizzle-orm';

import { toExerciseRow, type ExerciseRow } from '@/catalog/to-row';
import type { CatalogUpdatePlan, StoredExerciseRef } from '@/catalog/import-plan';
import { STARTER_EXERCISES, STARTER_LIBRARY_VERSION } from '@/catalog/starter';

import type { Database } from './client';
import { getValue, setValue } from './key-value';
import { exercise, exerciseOverride, exerciseState, sessionExercise } from './schema';

/** Rows per INSERT, well under SQLite's bound-parameter limit (~30 columns per row). */
const CHUNK = 200;

export interface LibraryInfo {
  version: string;
  attribution: string;
  exerciseCount: number;
  importedAt: number;
}

/** `excluded.<column>` for every column but the primary key and `keep`: an upsert. */
function upsertSetWithout(keep: readonly string[]) {
  const columns = getTableColumns(exercise);
  return Object.fromEntries(
    Object.entries(columns)
      .filter(([key]) => key !== 'id' && !keep.includes(key))
      .map(([key, column]) => [key, sql.raw(`excluded.${column.name}`)]),
  );
}

const libraryUpsertSet = upsertSetWithout([]);
/** A starter update keeps the guide an imported library gave it. */
const starterUpsertSet = upsertSetWithout(['mediaUri', 'instructions']);

type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

function upsertRows(tx: Tx, rows: ExerciseRow[], set = libraryUpsertSet) {
  for (let i = 0; i < rows.length; i += CHUNK) {
    tx.insert(exercise)
      .values(rows.slice(i, i + CHUNK))
      .onConflictDoUpdate({ target: exercise.id, set })
      .run();
  }
}

/** Animation (local file) and steps an imported library gives a starter exercise. */
export interface StarterGuideRow {
  id: string;
  mediaUri: string | null;
  instructions: string[];
}

/** Replaces the starter guides: the previous library's ones go, its folder is deleted. */
function applyStarterGuides(tx: Tx, guides: readonly StarterGuideRow[]) {
  const starter = eq(exercise.source, 'starter');
  tx.update(exercise).set({ mediaUri: null, instructions: [] }).where(starter).run();
  for (const g of guides) {
    tx.update(exercise)
      .set({ mediaUri: g.mediaUri, instructions: g.instructions })
      .where(and(eq(exercise.id, g.id), starter))
      .run();
  }
}

/** Inserts or refreshes the built-in starter exercises when the app ships a new version. */
export function seedStarterLibrary(db: Database): void {
  if (getValue<string>(db, 'starter_version') === STARTER_LIBRARY_VERSION) return;
  db.transaction((tx) => {
    upsertRows(
      tx,
      STARTER_EXERCISES.map((e) => toExerciseRow(e, 'starter', STARTER_LIBRARY_VERSION, null)),
      starterUpsertSet,
    );
    setValue(tx, 'starter_version', STARTER_LIBRARY_VERSION);
  });
}

export function loadStoredRefs(db: Database): StoredExerciseRef[] {
  return db.select({ id: exercise.id, source: exercise.source }).from(exercise).all();
}

/** Exercises that must survive a re-import: selected, with progress or with history. */
export function exerciseIdsInUse(db: Database): Set<string> {
  const ids = new Set<string>();
  const add = (rows: { id: string }[]) => rows.forEach((r) => ids.add(r.id));
  add(db.select({ id: sessionExercise.exerciseId }).from(sessionExercise).all());
  add(db.select({ id: exerciseState.exerciseId }).from(exerciseState).all());
  add(
    db
      .select({ id: exerciseOverride.exerciseId })
      .from(exerciseOverride)
      .where(sql`${exerciseOverride.selected} = 1`)
      .all(),
  );
  return ids;
}

export function applyCatalogUpdate(
  db: Database,
  plan: CatalogUpdatePlan,
  info: Omit<LibraryInfo, 'importedAt'>,
  mediaUriOf: (media: string | null) => string | null,
  now: number,
  starterGuides: readonly StarterGuideRow[] = [],
): void {
  db.transaction((tx) => {
    applyStarterGuides(tx, starterGuides);
    upsertRows(
      tx,
      plan.upserts.map((e) => toExerciseRow(e, 'library', info.version, mediaUriOf(e.media))),
    );
    for (let i = 0; i < plan.orphanIds.length; i += CHUNK) {
      tx.update(exercise)
        .set({ orphaned: true, mediaUri: null })
        .where(inArray(exercise.id, plan.orphanIds.slice(i, i + CHUNK)))
        .run();
    }
    for (let i = 0; i < plan.deleteIds.length; i += CHUNK) {
      tx.delete(exercise)
        .where(inArray(exercise.id, plan.deleteIds.slice(i, i + CHUNK)))
        .run();
    }
    setValue<LibraryInfo>(tx, 'library_info', { ...info, importedAt: now });
  });
}

export function getLibraryInfo(db: Database): LibraryInfo | null {
  return getValue<LibraryInfo>(db, 'library_info');
}
