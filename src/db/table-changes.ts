/**
 * Coalesced database change notifications. SQLite reports every changed row; a bulk write (library
 * import, restore) changes thousands. Subscribers hear once per table, 50 ms after the first change.
 */
import { addDatabaseChangeListener } from 'expo-sqlite';

const FLUSH_DELAY_MS = 50;

const subscribers = new Map<string, Set<() => void>>();
const pending = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

function flush() {
  timer = null;
  const tables = [...pending];
  pending.clear();
  for (const table of tables) subscribers.get(table)?.forEach((notify) => notify());
}

function listen() {
  if (listening) return;
  listening = true;
  addDatabaseChangeListener(({ tableName }) => {
    if (!subscribers.has(tableName)) return;
    pending.add(tableName);
    timer ??= setTimeout(flush, FLUSH_DELAY_MS);
  });
}

/** Calls `notify` after rows of `table` change; returns the unsubscribe function. */
export function onTableChange(table: string, notify: () => void): () => void {
  listen();
  let set = subscribers.get(table);
  if (!set) subscribers.set(table, (set = new Set()));
  set.add(notify);
  return () => {
    set.delete(notify);
    if (set.size === 0) subscribers.delete(table);
  };
}
