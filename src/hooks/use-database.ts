import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import { seedStarterLibrary } from '@/db/catalog-repository';
import { db } from '@/db/client';
import { ensureEquipmentDefaults } from '@/db/equipment-repository';
import migrations from '@/db/migrations/migrations';
import { ensureReminderDefaults } from '@/db/reminder-repository';
import { isOnboardingCompleted } from '@/db/settings-repository';
import { useAppStore } from '@/store/app-store';

export interface DatabaseStatus {
  ready: boolean;
  error: Error | null;
}

const NOT_READY: DatabaseStatus = { ready: false, error: null };
let seedResult: DatabaseStatus | null = null;

/**
 * Seeds defaults once per app process (each step is idempotent) and loads the onboarding flag.
 * Runs before any screen subscribing to the app store is mounted.
 */
function seedOnce(): DatabaseStatus {
  if (seedResult) return seedResult;
  try {
    seedStarterLibrary(db);
    ensureEquipmentDefaults(db);
    ensureReminderDefaults(db);
    // Once per process: after a hot reload the store (and its subscribers) already exist.
    if (useAppStore.getState().onboarded === null) {
      const onboarded = isOnboardingCompleted(db);
      // Full splash on the first launch, the short one on ordinary starts.
      useAppStore.setState({ onboarded, splash: onboarded ? 'short' : 'full' });
    }
    seedResult = { ready: true, error: null };
  } catch (e) {
    seedResult = { ready: false, error: e instanceof Error ? e : new Error(String(e)) };
  }
  return seedResult;
}

/** Applies pending migrations, then seeds the defaults. */
export function useDatabase(): DatabaseStatus {
  const migration = useMigrations(db, migrations);
  if (migration.error) return { ready: false, error: migration.error };
  if (!migration.success) return NOT_READY;
  return seedOnce();
}
