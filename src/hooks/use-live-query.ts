import { is } from 'drizzle-orm';
import { getTableConfig, SQLiteTable, type AnySQLiteSelect } from 'drizzle-orm/sqlite-core';
import { useEffect, useState } from 'react';

import { onTableChange } from '@/db/table-changes';

type LiveSelect = Pick<AnySQLiteSelect, '_' | 'then' | 'all'>;

/**
 * Like drizzle's `useLiveQuery` for a select on one table, but re-runs at most once per burst of
 * changes (drizzle's re-runs the query for every changed row, which stalls the JS thread during
 * bulk writes).
 */
export function useLiveQuery<T extends LiveSelect>(
  query: T,
  deps: readonly unknown[] = [],
): { data: Awaited<T>; error: Error | undefined; updatedAt: Date | undefined } {
  const [state, setState] = useState<{ data: Awaited<T>; updatedAt?: Date; error?: Error }>({
    data: [] as Awaited<T>,
  });

  useEffect(() => {
    const table = (query as unknown as { config: { table: unknown } }).config.table;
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
    const unsubscribe = is(table, SQLiteTable)
      ? onTableChange(getTableConfig(table).name, () => void run())
      : () => {};
    return () => {
      alive = false;
      unsubscribe();
    };
    // The query object is rebuilt on every render: `deps` says when it really changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data: state.data, error: state.error, updatedAt: state.updatedAt };
}
