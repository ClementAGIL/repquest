import { eq } from 'drizzle-orm';

import type { Database } from './client';
import { keyValue } from './schema';

/** Keys of the key/value table; one place so they never collide. */
export type StoreKey =
  | 'starter_version'
  | 'library_info'
  | 'settings'
  | 'profile'
  | 'onboarding_completed_at'
  | 'active_variants'
  | 'day_program'
  | 'cardio_state'
  | 'xp_total'
  | 'active_workout'
  | 'reminders_plan';

type Executor = Pick<Database, 'select' | 'insert' | 'delete'>;

export function getValue<T>(db: Executor, key: StoreKey): T | null {
  const row = db.select().from(keyValue).where(eq(keyValue.key, key)).get();
  return row ? (row.value as T) : null;
}

export function setValue<T>(db: Executor, key: StoreKey, value: T): void {
  db.insert(keyValue)
    .values({ key, value })
    .onConflictDoUpdate({ target: keyValue.key, set: { value } })
    .run();
}

export function deleteValue(db: Executor, key: StoreKey): void {
  db.delete(keyValue).where(eq(keyValue.key, key)).run();
}
