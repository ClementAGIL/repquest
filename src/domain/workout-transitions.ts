/** Phase transitions shared by the workout reducer (pure). */
import type { Phase, SetRecord, WorkoutState } from './workout-state';
import { emptyRecord } from './workout-state';
import type { WorkoutStep } from './workout-plan';
import { activeAt, effectiveMs, stopEffective } from './workout-time';

/** Phases that count as effective workout time (effort + rest). */
const COUNTING: readonly Phase[] = ['countdown', 'work', 'rest', 'transition'];

export function enter(
  s: WorkoutState,
  phase: Phase,
  now: number,
  endsAt: number | null,
): WorkoutState {
  const counting = COUNTING.includes(phase);
  const clock = counting ? activeAt(s.clock, now) : stopEffective(s.clock, now);
  return withValidation({ ...s, phase, phaseStartedAt: now, endsAt, clock }, now);
}

export function withValidation(s: WorkoutState, now: number): WorkoutState {
  if (s.validated || effectiveMs(s.clock, now) < s.minEffectiveMs) return s;
  return { ...s, validated: true };
}

export function workEndsAt(step: WorkoutStep, now: number): number | null {
  if (step.end === 'timed' && step.seconds !== null) return now + step.seconds * 1000;
  if (step.end === 'tempo' && step.reps !== null && step.tempoSecPerRep !== null) {
    return now + step.reps * step.tempoSecPerRep * 1000;
  }
  return null;
}

export function completeCurrent(s: WorkoutState, now: number): WorkoutState {
  const step = s.steps[s.cursor];
  if (!step) return s;
  const records = [...s.records];
  records[s.cursor] = markDone(records[s.cursor] ?? emptyRecord(), step, now);
  const next = { ...s, records };
  if (step.lastOfItem) return enter(next, 'feedback', now, null);
  return enter(next, 'rest', now, now + step.restAfterSec * 1000);
}

/** A done set keeps what the user entered and takes the planned values for the rest. */
export function markDone(record: SetRecord, step: WorkoutStep, now: number): SetRecord {
  return {
    ...record,
    done: true,
    doneAt: now,
    doneReps: record.doneReps ?? step.reps,
    doneKg: record.doneKg ?? step.loadKg,
    doneSeconds: record.doneSeconds ?? step.seconds,
  };
}

const isPending = (s: WorkoutState, i: number) =>
  s.records[i]?.done === false && !s.skippedItems.includes(s.steps[i]!.itemIndex);

/** Index of the next step after `from` that is neither done nor in a skipped item; -1 if none. */
export function nextPending(s: WorkoutState, from: number): number {
  return s.records.findIndex((_, i) => i > from && isPending(s, i));
}

/** Moves the cursor to the next pending step and waits (or starts it when automatic). */
export function advance(s: WorkoutState, now: number, autoStart: boolean): WorkoutState {
  const cursor = nextPending(s, s.cursor);
  if (cursor === -1) return enter(s, 'summary', now, null);
  const moved = { ...s, cursor };
  if (!autoStart) return enter(moved, 'awaitingStart', now, null);
  return enter(moved, 'work', now, workEndsAt(s.steps[cursor]!, now));
}

export function afterRest(s: WorkoutState, now: number): WorkoutState {
  if (s.phase === 'transition') {
    // The cursor already shows the next exercise; it may have been ticked or skipped meanwhile.
    const cursor = isPending(s, s.cursor) ? s.cursor : nextPending(s, s.cursor);
    if (cursor === -1) return enter(s, 'summary', now, null);
    return enter({ ...s, cursor }, 'awaitingStart', now, null);
  }
  const step = s.steps[s.cursor]!;
  return advance(s, now, step.autoStartNext);
}

/** Applies every timer that expired up to `now` (several after a long background period). */
export function tick(s: WorkoutState, now: number): WorkoutState {
  let state = withValidation(s, now);
  for (let guard = 0; guard < state.steps.length * 4 + 4; guard++) {
    const next = expire(state, now);
    if (next === state) break;
    state = next;
  }
  return withValidation(state, now);
}

function expire(s: WorkoutState, now: number): WorkoutState {
  if (s.endsAt === null || now < s.endsAt) return s;
  const at = s.endsAt;
  switch (s.phase) {
    case 'countdown':
      return enter(s, 'work', at, workEndsAt(s.steps[s.cursor]!, at));
    case 'work':
      return completeCurrent(s, at);
    case 'rest':
    case 'transition':
      return afterRest(s, at);
    default:
      return s;
  }
}
