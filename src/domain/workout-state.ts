/** Guided workout state: types, events and the initial state. See workout-machine.ts. */
import type { Feeling } from './types';
import type { WorkoutStep } from './workout-plan';
import type { EffectiveClock } from './workout-time';

export const COUNTDOWN_MS = 3000;
export const ADD_REST_MS = 15_000;

export type Phase =
  | 'ready'
  | 'countdown'
  | 'work'
  | 'rest'
  | 'awaitingStart'
  | 'feedback'
  | 'transition'
  | 'paused'
  | 'summary'
  | 'done';

export interface SetRecord {
  done: boolean;
  doneReps: number | null;
  doneKg: number | null;
  doneSeconds: number | null;
  repsInReserve: number | null;
  doneAt: number | null;
}

export interface WorkoutState {
  steps: WorkoutStep[];
  records: SetRecord[];
  cursor: number;
  phase: Phase;
  phaseStartedAt: number;
  /** End of the current countdown / timed work / rest / transition; null otherwise. */
  endsAt: number | null;
  /**
   * What a pause froze: the phase, its remaining time and how long it had run (the set timer and
   * the tempo beeps continue from there). `elapsedMs` is missing in workouts saved before it.
   */
  paused: { phase: Phase; remainingMs: number | null; elapsedMs?: number } | null;
  feelings: Record<number, Feeling>;
  skippedItems: number[];
  clock: EffectiveClock;
  minEffectiveMs: number;
  validated: boolean;
}

export type WorkoutEvent =
  | { type: 'START_SET'; now: number }
  | { type: 'TICK'; now: number }
  | { type: 'SET_DONE'; now: number }
  | { type: 'SKIP_REST'; now: number }
  | { type: 'ADD_REST'; now: number }
  | { type: 'TOGGLE_SET'; index: number; now: number }
  | { type: 'EDIT_SET'; index: number; patch: Partial<Omit<SetRecord, 'done' | 'doneAt'>> }
  | { type: 'SET_PLANNED_LOAD'; itemIndex: number; exerciseId: string; loadKg: number }
  | { type: 'REPLACE_EXERCISE'; itemIndex: number; steps: WorkoutStep[]; now: number }
  | { type: 'SKIP_EXERCISE'; now: number }
  | { type: 'FEELING'; value: Feeling; now: number }
  | { type: 'PAUSE'; now: number }
  | { type: 'RESUME'; now: number }
  | { type: 'FINISH'; now: number }
  | { type: 'CLOSE' };

export const emptyRecord = (): SetRecord => ({
  done: false,
  doneReps: null,
  doneKg: null,
  doneSeconds: null,
  repsInReserve: null,
  doneAt: null,
});

export function initWorkout(
  steps: WorkoutStep[],
  now: number,
  minDailyMinutes: number,
): WorkoutState {
  return {
    steps,
    records: steps.map(emptyRecord),
    cursor: 0,
    phase: steps.length > 0 ? 'ready' : 'summary',
    phaseStartedAt: now,
    endsAt: null,
    paused: null,
    feelings: {},
    skippedItems: [],
    clock: { accumulatedMs: 0, activeSince: null },
    minEffectiveMs: minDailyMinutes * 60_000,
    validated: false,
  };
}
