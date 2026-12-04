/**
 * F8: JSON backup to a folder the user picks (Storage Access Framework) and restore from a file.
 * The file is size-checked before it is read and fully validated before anything is replaced.
 * Photos and videos added to exercises are not inside the file.
 */
import * as Notifications from 'expo-notifications';
import { Directory, File } from 'expo-file-system';

import { backupSchema, MAX_BACKUP_BYTES, type Backup } from '@/db/backup-schema';
import { clearUserData, exportBackup, restoreBackup } from '@/db/backup-repository';
import type { Database } from '@/db/client';
import { ensureEquipmentDefaults } from '@/db/equipment-repository';
import { ensureReminderDefaults } from '@/db/reminder-repository';
import { isOnboardingCompleted } from '@/db/settings-repository';
import { toIsoDate } from '@/domain/dates';
import { rescheduleReminders } from '@/services/notifications';

export class BackupError extends Error {}

/** Writes `repquest-backup-<date>.json` in a picked folder; null when cancelled. */
export async function exportToFolder(db: Database, now: number): Promise<string | null> {
  let dir: Directory;
  try {
    dir = await Directory.pickDirectoryAsync();
  } catch {
    return null;
  }
  const name = `repquest-backup-${toIsoDate(now)}`;
  const file = dir.createFile(name, 'application/json');
  await file.write(JSON.stringify(exportBackup(db, now)));
  return file.name;
}

/** Lets the user pick a backup file and validates it; null when cancelled. */
export async function pickBackup(): Promise<Backup | null> {
  const picked = await File.pickFileAsync({ mimeTypes: ['application/json'] });
  if (picked.canceled) return null;
  const file = picked.result;
  if (file.size > MAX_BACKUP_BYTES) throw new BackupError('This file is too large.');
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new BackupError('This file is not a RepQuest backup.');
  }
  const parsed = backupSchema.safeParse(json);
  if (!parsed.success) throw new BackupError('This file is not a valid RepQuest backup.');
  return parsed.data;
}

/** Re-seeds the defaults the app expects, then rebuilds the reminders. Returns the onboarded flag. */
async function afterReplace(db: Database): Promise<boolean> {
  ensureEquipmentDefaults(db);
  ensureReminderDefaults(db);
  const onboarded = isOnboardingCompleted(db);
  if (onboarded) await rescheduleReminders();
  else await Notifications.cancelAllScheduledNotificationsAsync();
  return onboarded;
}

/** Replaces all user data; on failure (rows that do not fit together) nothing changes. */
export async function applyBackup(db: Database, backup: Backup): Promise<boolean> {
  try {
    restoreBackup(db, backup);
  } catch {
    throw new BackupError('This backup does not fit together. Nothing was changed.');
  }
  return afterReplace(db);
}

/** Erases history and settings (the exercise library stays); the onboarding starts again. */
export async function resetAll(db: Database): Promise<boolean> {
  db.transaction(() => clearUserData(db));
  return afterReplace(db);
}
