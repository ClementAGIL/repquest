import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  type AppSettings,
  type Profile,
} from '@/domain/settings';

import type { Database } from './client';
import { deleteValue, getValue, setValue } from './key-value';

/** Stored settings merged over the defaults, so new settings get their default value. */
export function getSettings(db: Database): AppSettings {
  const stored = getValue<Partial<AppSettings>>(db, 'settings') ?? {};
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    workout: { ...DEFAULT_SETTINGS.workout, ...stored.workout },
  };
}

export function saveSettings(db: Database, patch: Partial<AppSettings>): AppSettings {
  const next = { ...getSettings(db), ...patch };
  setValue(db, 'settings', next);
  return next;
}

export function getProfile(db: Database): Profile {
  return { ...DEFAULT_PROFILE, ...getValue<Partial<Profile>>(db, 'profile') };
}

export function saveProfile(db: Database, profile: Profile): void {
  setValue(db, 'profile', profile);
}

export function isOnboardingCompleted(db: Database): boolean {
  return getValue<number>(db, 'onboarding_completed_at') !== null;
}

export function completeOnboarding(db: Database, now: number): void {
  setValue(db, 'onboarding_completed_at', now);
}

/** Developer menu: the next start shows the onboarding again (answers are kept as defaults). */
export function resetOnboarding(db: Database): void {
  deleteValue(db, 'onboarding_completed_at');
}

/** Variant chain → active exercise id (bodyweight progressions). */
export function getActiveVariants(db: Database): Record<string, string> {
  return getValue<Record<string, string>>(db, 'active_variants') ?? {};
}

export function saveActiveVariants(db: Database, variants: Record<string, string>): void {
  setValue(db, 'active_variants', { ...getActiveVariants(db), ...variants });
}
