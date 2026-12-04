/** Writes that belong to the first-run flow. */
import type { Profile } from '@/domain/settings';
import { startingLevels } from '@/domain/starting-levels';

import type { Database } from './client';
import { seedTargetReps } from './exercise-state-repository';
import { saveActiveVariants, saveProfile } from './settings-repository';

/** Saves the profile and the bodyweight starting levels it implies (F9). */
export function applyOnboardingProfile(db: Database, profile: Profile): void {
  const levels = startingLevels(profile);
  saveProfile(db, profile);
  saveActiveVariants(db, levels.activeVariants);
  seedTargetReps(db, levels.targetReps);
}
