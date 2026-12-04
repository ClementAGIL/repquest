import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import { seedStarterLibrary } from '@/db/catalog-repository';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';

export interface DatabaseStatus {
  ready: boolean;
  error: Error | null;
}

const NOT_READY: DatabaseStatus = { ready: false, error: null };
let seedResult: DatabaseStatus | null = null;

/** Seeds the starter library once per app process (idempotent: skipped when up to date). */
function seedOnce(): DatabaseStatus {
  if (seedResult) return seedResult;
  try {
    seedStarterLibrary(db);
    seedResult = { ready: true, error: null };
  } catch (e) {
    seedResult = { ready: false, error: e instanceof Error ? e : new Error(String(e)) };
  }
  return seedResult;
}

/** Applies pending migrations, then seeds the starter library. */
export function useDatabase(): DatabaseStatus {
  const migration = useMigrations(db, migrations);
  if (migration.error) return { ready: false, error: migration.error };
  if (!migration.success) return NOT_READY;
  return seedOnce();
}
