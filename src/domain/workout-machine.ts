/**
 * Guided workout state machine (pure reducer). A hook drives it with TICK(now) and turns phase
 * changes into beeps / vibrations. Every timer is an absolute timestamp (`endsAt`), so the state
 * stays correct when the screen is locked or the app is killed and restored.
 *
 * ready → countdown → work → rest → awaitingStart → countdown … → feedback → transition → …
 * → summary → done. `paused` is reachable from work, rest and awaitingStart.
 */
import type { WorkoutStep } from './workout-plan';
import {
  ADD_REST_MS,
  COUNTDOWN_MS,
  emptyRecord,
  type SetRecord,
  type WorkoutEvent,
  type WorkoutState,
} from './workout-state';
import { effectiveMs } from './workout-time';
import {
  advance,
  afterRest,
  completeCurrent,
  enter,
  markDone,
  nextPending,
  tick,
} from './workout-transitions';

export * from './workout-state';

export function workoutReducer(s: WorkoutState, e: WorkoutEvent): WorkoutState {
  switch (e.type) {
    case 'START_SET':
      if (s.phase !== 'ready' && s.phase !== 'awaitingStart') return s;
      return enter(s, 'countdown', e.now, e.now + COUNTDOWN_MS);

    case 'TICK':
      return tick(s, e.now);

    case 'SET_DONE':
      return s.phase === 'work' ? completeCurrent(s, e.now) : s;

    case 'SKIP_REST':
      return s.phase === 'rest' || s.phase === 'transition' ? afterRest(s, e.now) : s;

    case 'ADD_REST':
      if ((s.phase !== 'rest' && s.phase !== 'transition') || s.endsAt === null) return s;
      return { ...s, endsAt: s.endsAt + ADD_REST_MS };

    case 'TOGGLE_SET':
      return toggleSet(s, e.index, e.now);

    case 'EDIT_SET': {
      if (!s.records[e.index]) return s;
      const records = [...s.records];
      records[e.index] = { ...records[e.index]!, ...e.patch };
      return { ...s, records };
    }

    case 'SET_PLANNED_LOAD':
      return {
        ...s,
        steps: s.steps.map((st, i) =>
          st.itemIndex === e.itemIndex && st.exerciseId === e.exerciseId && !s.records[i]?.done
            ? { ...st, loadKg: e.loadKg }
            : st,
        ),
      };

    case 'REPLACE_EXERCISE':
      return replaceExercise(s, e.itemIndex, e.steps, e.now);

    case 'SKIP_EXERCISE': {
      const step = s.steps[s.cursor];
      if (!step || ['summary', 'done', 'paused', 'feedback'].includes(s.phase)) return s;
      const skipped = { ...s, skippedItems: [...s.skippedItems, step.itemIndex] };
      return advance(skipped, e.now, false);
    }

    case 'FEELING': {
      if (s.phase !== 'feedback') return s;
      const step = s.steps[s.cursor]!;
      const withFeeling = { ...s, feelings: { ...s.feelings, [step.itemIndex]: e.value } };
      const upcoming = nextPending(s, s.cursor);
      if (upcoming === -1) return enter(withFeeling, 'summary', e.now, null);
      // During the transition the cursor shows (and Skip / Card act on) the next exercise.
      const moved = { ...withFeeling, cursor: upcoming };
      return enter(moved, 'transition', e.now, e.now + step.restAfterSec * 1000);
    }

    case 'PAUSE':
      if (!['work', 'rest', 'awaitingStart'].includes(s.phase)) return s;
      return {
        ...enter(s, 'paused', e.now, null),
        paused: {
          phase: s.phase,
          remainingMs: s.endsAt === null ? null : Math.max(0, s.endsAt - e.now),
          elapsedMs: Math.max(0, e.now - s.phaseStartedAt),
        },
      };

    case 'RESUME': {
      if (s.phase !== 'paused' || !s.paused) return s;
      const { phase, remainingMs, elapsedMs = 0 } = s.paused;
      return {
        ...enter(s, phase, e.now, remainingMs === null ? null : e.now + remainingMs),
        // The phase goes on where it stopped: the set timer does not restart at 0.
        phaseStartedAt: e.now - elapsedMs,
        paused: null,
      };
    }

    case 'FINISH':
      return s.phase === 'done' ? s : enter(s, 'summary', e.now, null);

    case 'CLOSE':
      return s.phase === 'summary' ? { ...s, phase: 'done' } : s;
  }
}

function toggleSet(s: WorkoutState, index: number, now: number): WorkoutState {
  const record = s.records[index];
  if (!record) return s;
  if (index === s.cursor && s.phase === 'work' && !record.done) return completeCurrent(s, now);
  const step = s.steps[index]!;
  const records = [...s.records];
  // Unticking keeps the corrected values, so ticking again restores them.
  records[index] = record.done
    ? { ...record, done: false, doneAt: null }
    : markDone(record, step, now);
  const next = { ...s, records };
  // Checking the set the user is about to start moves on to the next one.
  if (index === s.cursor && !record.done && (s.phase === 'ready' || s.phase === 'awaitingStart')) {
    return advance(next, now, false);
  }
  return next;
}

/** Replaces the not-done steps of an item with the steps of another exercise. */
function replaceExercise(
  s: WorkoutState,
  itemIndex: number,
  replacement: WorkoutStep[],
  now: number,
): WorkoutState {
  const isPending = (i: number) => s.steps[i]!.itemIndex === itemIndex && !s.records[i]!.done;
  const insertAt = s.steps.findIndex((_, i) => isPending(i));
  if (insertAt === -1 || replacement.length === 0) return s;
  const added = replacement.map((st) => ({ ...st, itemIndex }));
  const steps: WorkoutStep[] = [];
  const records: SetRecord[] = [];
  s.steps.forEach((st, i) => {
    if (i === insertAt) {
      steps.push(...added);
      records.push(...added.map(emptyRecord));
    }
    if (!isPending(i)) {
      steps.push(st);
      records.push(s.records[i]!);
    }
  });
  return enter({ ...s, steps, records, cursor: insertAt }, 'awaitingStart', now, null);
}

/** The step the screen shows: during a rest between sets, the upcoming set (load, target). */
export function shownIndex(s: WorkoutState): number {
  if (s.phase !== 'rest') return s.cursor;
  const next = nextPending(s, s.cursor);
  return next === -1 ? s.cursor : next;
}

/** Effective seconds so far (effort + rest, pauses excluded). */
export const effectiveSeconds = (s: WorkoutState, now: number) =>
  Math.floor(effectiveMs(s.clock, now) / 1000);
