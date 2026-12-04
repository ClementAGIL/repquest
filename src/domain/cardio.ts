/**
 * R11: cardio progression on dedicated cardio days.
 * Phase 1, endurance (conversational pace): 10 → 30 min, +2 min per successful session
 * (feeling ≤ 3). Once 20 min are held, intervals unlock and cardio days alternate between
 * intervals and endurance (the long cardio keeps growing to 30 min).
 * Intervals start at 30 s fast / 90 s slow × 6; rounds grow to 10, then the work/rest ratio
 * moves one step harder and rounds go back to 6. "Too hard" (5) steps back.
 * The 5-min finisher uses the endurance settings.
 */
import type { CardioMode, Feeling } from './types';

export const ENDURANCE_MIN_MINUTES = 10;
export const ENDURANCE_MAX_MINUTES = 30;
export const ENDURANCE_STEP_MINUTES = 2;
export const INTERVALS_UNLOCK_MINUTES = 20;
export const MIN_ROUNDS = 6;
export const MAX_ROUNDS = 10;
export const FINISHER_MINUTES = 5;

/** Interval ratios from easiest to hardest: [work s, rest s]. */
export const INTERVAL_RATIOS: readonly (readonly [number, number])[] = [
  [30, 90],
  [30, 60],
  [40, 60],
  [45, 45],
  [60, 60],
];

export interface CardioState {
  enduranceMinutes: number;
  intervalsUnlocked: boolean;
  ratioIndex: number;
  rounds: number;
  /** Mode of the last dedicated cardio session; used to alternate once intervals are unlocked. */
  lastMode: CardioMode | null;
}

export const INITIAL_CARDIO_STATE: CardioState = {
  enduranceMinutes: ENDURANCE_MIN_MINUTES,
  intervalsUnlocked: false,
  ratioIndex: 0,
  rounds: MIN_ROUNDS,
  lastMode: null,
};

export type CardioPlan =
  | { mode: 'endurance'; minutes: number }
  | { mode: 'intervals'; workSec: number; restSec: number; rounds: number; minutes: number };

export function nextCardioMode(state: CardioState): CardioMode {
  if (!state.intervalsUnlocked) return 'endurance';
  return state.lastMode === 'intervals' ? 'endurance' : 'intervals';
}

export function planCardio(state: CardioState): CardioPlan {
  if (nextCardioMode(state) === 'endurance') {
    return { mode: 'endurance', minutes: state.enduranceMinutes };
  }
  const [workSec, restSec] = INTERVAL_RATIOS[state.ratioIndex] ?? INTERVAL_RATIOS[0]!;
  const minutes = ((workSec + restSec) * state.rounds) / 60;
  return { mode: 'intervals', workSec, restSec, rounds: state.rounds, minutes };
}

export const finisherPlan = (): CardioPlan => ({ mode: 'endurance', minutes: FINISHER_MINUTES });

/** State after a dedicated cardio session of `mode` completed with `feeling`. */
export function nextCardioState(
  state: CardioState,
  mode: CardioMode,
  feeling: Feeling,
): CardioState {
  const success = feeling <= 3;
  if (mode === 'endurance') {
    const delta = success ? ENDURANCE_STEP_MINUTES : feeling === 5 ? -ENDURANCE_STEP_MINUTES : 0;
    const minutes = Math.min(
      ENDURANCE_MAX_MINUTES,
      Math.max(ENDURANCE_MIN_MINUTES, state.enduranceMinutes + delta),
    );
    const heldUnlock = success && state.enduranceMinutes >= INTERVALS_UNLOCK_MINUTES;
    return {
      ...state,
      enduranceMinutes: minutes,
      intervalsUnlocked: state.intervalsUnlocked || heldUnlock,
      lastMode: 'endurance',
    };
  }
  return { ...state, ...nextIntervals(state, feeling), lastMode: 'intervals' };
}

function nextIntervals(state: CardioState, feeling: Feeling) {
  const { ratioIndex, rounds } = state;
  if (feeling === 5) {
    if (rounds > MIN_ROUNDS) return { ratioIndex, rounds: rounds - 1 };
    return ratioIndex > 0
      ? { ratioIndex: ratioIndex - 1, rounds: MAX_ROUNDS }
      : { ratioIndex, rounds };
  }
  if (feeling === 4) return { ratioIndex, rounds };
  if (rounds < MAX_ROUNDS) return { ratioIndex, rounds: rounds + 1 };
  if (ratioIndex < INTERVAL_RATIOS.length - 1)
    return { ratioIndex: ratioIndex + 1, rounds: MIN_ROUNDS };
  return { ratioIndex, rounds };
}
