import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import type { StoreKey } from '@/db/key-value';
import { keyValue } from '@/db/schema';

/** A key/value entry, live; null when not set. */
export function useStoredValue<T>(key: StoreKey): T | null {
  const { data } = useLiveQuery(db.select().from(keyValue).where(eq(keyValue.key, key)), [key]);
  return (data[0]?.value as T | undefined) ?? null;
}
