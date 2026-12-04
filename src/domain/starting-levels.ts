/**
 * F9: starting level of bodyweight exercises from the onboarding answers (push-ups and squats
 * done in a row). Starts at ~60 % of the maximum so the first sessions feel doable.
 */
import type { Profile } from './settings';

export const START_RATIO = 0.6;

export interface StartingLevels {
  /** Variant chain → active exercise id. */
  activeVariants: Record<string, string>;
  /** Exercise id → starting target reps. */
  targetReps: Record<string, number>;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const start = (count: number, min: number, max: number) =>
  clamp(Math.round(count * START_RATIO), min, max);

export function startingLevels(profile: Profile): StartingLevels {
  const { pushUps, squats } = profile;
  const classic = pushUps.variant === 'classic' && pushUps.count >= 3;
  const pushUpId = classic ? 'push-up' : 'knee-push-up';
  const squatId = squats >= 10 ? 'bodyweight-squat' : 'box-squat';
  return {
    activeVariants: { 'push-up': pushUpId, squat: squatId },
    targetReps: {
      [pushUpId]: start(pushUps.count, 5, 15),
      [squatId]: start(squats, 8, 20),
    },
  };
}
