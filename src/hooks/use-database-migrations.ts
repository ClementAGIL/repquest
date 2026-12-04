import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';

/** Applies pending SQLite migrations once at startup. */
export function useDatabaseMigrations() {
  return useMigrations(db, migrations);
}
