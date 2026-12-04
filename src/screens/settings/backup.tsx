import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import type { Backup } from '@/db/backup-schema';
import { db } from '@/db/client';
import { applyBackup, BackupError, exportToFolder, pickBackup, resetAll } from '@/services/backup';
import { toIsoDate } from '@/domain/dates';
import { useAppStore } from '@/store/app-store';
import { spacing } from '@/theme';
import { shortDate } from '@/utils/format';

const now = () => Date.now();

/** "4 Dec 2026", in local time. */
const backupDate = (b: Backup) => {
  const at = Date.parse(b.exportedAt);
  return Number.isNaN(at)
    ? 'an unknown date'
    : `${shortDate(toIsoDate(at))} ${new Date(at).getFullYear()}`;
};
const sessions = (n: number) => `${n} ${n === 1 ? 'session' : 'sessions'}`;

const fail = (title: string, error: unknown) =>
  Alert.alert(title, error instanceof BackupError ? error.message : 'Something went wrong.');

/** F8: export, restore and reset. */
export function BackupSettings() {
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const run = async (task: () => Promise<void>, errorTitle: string) => {
    setBusy(true);
    setStatus('Working…');
    try {
      await task();
    } catch (e) {
      setStatus(null);
      fail(errorTitle, e);
    } finally {
      setBusy(false);
    }
  };

  const exportNow = () =>
    run(async () => {
      const name = await exportToFolder(db, now());
      setStatus(name ? `Saved ${name}` : null);
    }, 'Export failed');

  const replaceWith = (backup: Backup) =>
    run(async () => {
      const onboarded = await applyBackup(db, backup);
      setStatus(`Restored the backup of ${backupDate(backup)}`);
      setOnboarded(onboarded);
    }, 'Restore failed');

  const restore = () =>
    run(async () => {
      const backup = await pickBackup();
      setStatus(null);
      if (!backup) return;
      Alert.alert(
        'Replace your data?',
        `Your history and settings are replaced by the backup of ${backupDate(backup)} (${sessions(backup.tables.session.length)}).`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Replace', style: 'destructive', onPress: () => void replaceWith(backup) },
        ],
      );
    }, 'Restore failed');

  const reset = () =>
    Alert.alert(
      'Erase everything?',
      'History, measurements, settings and your own exercises are deleted. Export a backup first if you may want them back.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Erase',
          style: 'destructive',
          onPress: () => void run(async () => setOnboarded(await resetAll(db)), 'Reset failed'),
        },
      ],
    );

  return (
    <Screen underHeader>
      <Card style={styles.card}>
        <SectionHeader
          title="Backup"
          hint="One JSON file with your history, measurements, settings and own exercises. Photos and videos are not included."
        />
        <Button label="Export a backup" onPress={() => void exportNow()} disabled={busy} />
        <Button
          label="Restore a backup"
          variant="secondary"
          onPress={() => void restore()}
          disabled={busy}
        />
        {status ? (
          <AppText variant="caption" tone="muted">
            {status}
          </AppText>
        ) : null}
      </Card>
      <Card style={styles.card}>
        <SectionHeader
          title="Reset"
          hint="Start again from the onboarding. The exercise library stays."
        />
        <Button label="Erase all my data" variant="secondary" onPress={reset} disabled={busy} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
