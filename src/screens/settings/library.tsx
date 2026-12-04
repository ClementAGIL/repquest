import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import type { LibraryInfo } from '@/db/catalog-repository';
import { useStoredValue } from '@/hooks/use-stored-value';
import { spacing } from '@/theme';

import { useLibraryImport, type ImportState } from './use-library-import';

export function LibrarySettings() {
  const library = useStoredValue<LibraryInfo>('library_info');
  const { state, start } = useLibraryImport();
  const importing = state.status === 'importing';
  return (
    <Screen underHeader>
      <Card style={styles.card}>
        <SectionHeader title={library ? `Library ${library.version}` : 'Starter library'} />
        <AppText tone="muted">
          {library
            ? `${library.exerciseCount} exercises imported. ${library.attribution}`
            : 'Using the starter library. Import the full library to get more exercises with animations.'}
        </AppText>
      </Card>
      <Card style={styles.card}>
        <SectionHeader
          title="Import"
          hint="Pick a repquest-library-… folder made by the library builder (see the README). Your list, edits, custom exercises and history are kept."
        />
        <Button
          label={importing ? 'Importing…' : 'Import a library folder'}
          onPress={start}
          disabled={importing}
        />
        <ImportStatus state={state} />
      </Card>
    </Screen>
  );
}

function ImportStatus({ state }: { state: ImportState }) {
  switch (state.status) {
    case 'idle':
      return null;
    case 'importing':
      return (
        <AppText tone="muted" accessibilityLiveRegion="polite">
          {state.progress
            ? `Copying media ${state.progress.copied} / ${state.progress.total}…`
            : 'Reading the library…'}
        </AppText>
      );
    case 'done': {
      const { added, updated, orphaned } = state.result;
      return (
        <AppText accessibilityLiveRegion="polite">
          Done: {added} added, {updated} updated{orphaned ? `, ${orphaned} kept from before` : ''}.
          New exercises are in Exercises › Available.
        </AppText>
      );
    }
    case 'failed':
      return (
        <AppText tone="accent" accessibilityLiveRegion="polite">
          {state.message}
        </AppText>
      );
  }
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
