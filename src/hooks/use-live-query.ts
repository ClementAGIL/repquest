import { is } from 'drizzle-orm';
import { getTableConfig, SQLiteTable, type AnySQLiteSelect } from 'drizzle-orm/sqlite-core';
import { useEffect, useState } from 'react';

import { onTableChange } from '@/db/table-changes';

type LiveSelect = Pick<AnySQLiteSelect, '_' | 'then' | 'all'>;

/** Names of the tables a select reads: its main table and every joined one. */
function tablesOf(query: LiveSelect): string[] {
  const { config } = query as unknown as {
    config: { table: unknown; joins?: { table: unknown }[] };
  };
  return [config.table, ...(config.joins ?? []).map((j) => j.table)]
    .filter((t): t is SQLiteTable => is(t, SQLiteTable))
    .map((t) => getTableConfig(t).name);
}

/**
 * Like drizzle's `useLiveQuery`, with two differences: it re-runs when ANY table of the select
 * changes (joins included; drizzle's only watches the main table), and at most once per burst of
 * changes (drizzle's re-runs for every changed row, which stalls the JS thread on bulk writes).
 */
export function useLiveQuery<T extends LiveSelect>(
  query: T,
  deps: readonly unknown[] = [],
): { data: Awaited<T>; error: Error | undefined; updatedAt: Date | undefined } {
  const [state, setState] = useState<{ data: Awaited<T>; updatedAt?: Date; error?: Error }>({
    data: [] as Awaited<T>,
  });

  useEffect(() => {
    let alive = true;
    const run = () =>
      query.then(
        (data) => alive && setState({ data: data as Awaited<T>, updatedAt: new Date() }),
        (error: unknown) =>
          alive &&
          setState((s) => ({
            ...s,
            error: error instanceof Error ? error : new Error(String(error)),
          })),
      );
    void run();
    // Several tables changed in the same burst: one re-run.
    let queued = false;
    const refresh = () => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        void run();
      });
    };
    const stops = tablesOf(query).map((name) => onTableChange(name, refresh));
    return () => {
      alive = false;
      stops.forEach((stop) => stop());
    };
    // The query object is rebuilt on every render: `deps` says when it really changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data: state.data, error: state.error, updatedAt: state.updatedAt };
}
