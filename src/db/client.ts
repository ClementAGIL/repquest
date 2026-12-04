import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

export const DATABASE_NAME = 'repquest.db';

// The change listener powers live queries (screens refresh when their data changes).
const sqlite = openDatabaseSync(DATABASE_NAME, { enableChangeListener: true });
// WAL keeps reads fast while a write transaction runs; foreign keys enforce cascades.
sqlite.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

export const db = drizzle(sqlite, { schema });
export type Database = typeof db;
