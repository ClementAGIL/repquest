import { useState } from 'react';

import { LibraryImportError } from '@/catalog/import-plan';
import {
  importLibrary,
  pickLibraryFolder,
  type ImportProgress,
  type ImportResult,
} from '@/services/library-import';

export type ImportState =
  | { status: 'idle' }
  | { status: 'importing'; progress: ImportProgress | null }
  | { status: 'done'; result: ImportResult }
  | { status: 'failed'; message: string };

/** Folder picker → import with progress → result or error message. */
export function useLibraryImport() {
  const [state, setState] = useState<ImportState>({ status: 'idle' });

  const start = async () => {
    const folder = await pickLibraryFolder();
    if (!folder) return;
    setState({ status: 'importing', progress: null });
    try {
      const result = await importLibrary(folder, (progress) =>
        setState({ status: 'importing', progress }),
      );
      setState({ status: 'done', result });
    } catch (e) {
      const message =
        e instanceof LibraryImportError ? e.message : 'The import failed; nothing was changed.';
      setState({ status: 'failed', message });
    }
  };

  return { state, start };
}
