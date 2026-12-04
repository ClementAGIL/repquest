/**
 * F3: the beeps and vibrations of a set, as a pure schedule. The workout hook asks which cues fall
 * in (from, to] for the current state on each display tick, so cues stay on time without any
 * countdown timer, and a late tick plays each cue once.
 */
import type { WorkoutState } from './workout-state';

export type Cue =
  /** Short beep (3-2-1, last seconds). */
  | 'tick'
  /** Long beep + vibration: go. */
  | 'go'
  /** Double beep (+ vibration): done, or a rest is over and the next start waits for a tap. */
  | 'double'
  /** One beep per tempo repetition. */
  | 'rep'
  /** Beep + vibration 10 s before the end of a rest. */
  | 'warn'
  /** Discreet reminder 30 s after the rest ended without a start. */
  | 'nudge';

export const REST_WARNING_MS = 10_000;
export const START_NUDGE_MS = 30_000;

const inWindow = (t: number, from: number, to: number) => t > from && t <= to;

export function cuesBetween(s: WorkoutState, from: number, to: number): Cue[] {
  const timeline = scheduleOf(s);
  return timeline.filter(([t]) => inWindow(t, from, to)).map(([, cue]) => cue);
}

function scheduleOf(s: WorkoutState): [number, Cue][] {
  const end = s.endsAt;
  const step = s.steps[s.cursor];
  switch (s.phase) {
    case 'countdown':
      // The first tick is played on the START_SET tap itself.
      return end === null
        ? []
        : [
            [end - 2000, 'tick'],
            [end - 1000, 'tick'],
            [end, 'go'],
          ];
    case 'work': {
      if (end === null || !step) return [];
      if (step.end === 'tempo' && step.tempoSecPerRep && step.reps) {
        const reps: [number, Cue][] = [];
        for (let r = 1; r < step.reps; r++) {
          reps.push([s.phaseStartedAt + r * step.tempoSecPerRep * 1000, 'rep']);
        }
        return [...reps, [end, 'double']];
      }
      return [
        [end - 3000, 'tick'],
        [end - 2000, 'tick'],
        [end - 1000, 'tick'],
        [end, 'double'],
      ];
    }
    case 'rest':
    case 'transition': {
      if (end === null) return [];
      // Between sets the next one starts by itself: the rest ends on "go".
      const autoStart = s.phase === 'rest' && step?.autoStartNext === true;
      return [
        [end - REST_WARNING_MS, 'warn'],
        [end - 3000, 'tick'],
        [end - 2000, 'tick'],
        [end - 1000, 'tick'],
        [end, autoStart ? 'go' : 'double'],
      ];
    }
    case 'awaitingStart':
      return [[s.phaseStartedAt + START_NUDGE_MS, 'nudge']];
    default:
      return [];
  }
}
