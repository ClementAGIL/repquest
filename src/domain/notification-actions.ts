/**
 * F7: what the buttons of a notification do (pure). The service turns these into side effects.
 * - reminder: "Just 1 set" opens the minimum version, "Later" re-sends the reminder in 30 min;
 * - commitment ("What time tomorrow?"): usual time, 1 h earlier or 1 h later, without opening the app.
 */
import { addDays } from './dates';
import type { IsoDate, TimeOfDay } from './types';

export const LATER_MIN = 30;
export const COMMIT_SHIFT_MIN = 60;

export const ACTIONS = {
  justOneSet: 'just_one_set',
  later: 'later',
  commitUsual: 'commit_usual',
  commitEarlier: 'commit_earlier',
  commitLater: 'commit_later',
} as const;

export type ActionId = (typeof ACTIONS)[keyof typeof ACTIONS];

const toMinutes = (t: TimeOfDay) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const fromMinutes = (m: number): TimeOfDay => {
  const clamped = Math.min(23 * 60 + 59, Math.max(0, m));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  return `${hh}:${String(clamped % 60).padStart(2, '0')}`;
};

/** The time committed for tomorrow by a commitment button, or null for another action. */
export function committedTime(action: string, usual: TimeOfDay): TimeOfDay | null {
  const shift =
    action === ACTIONS.commitUsual
      ? 0
      : action === ACTIONS.commitEarlier
        ? -COMMIT_SHIFT_MIN
        : action === ACTIONS.commitLater
          ? COMMIT_SHIFT_MIN
          : null;
  return shift === null ? null : fromMinutes(toMinutes(usual) + shift);
}

/** The day a commitment answered on `answeredOn` applies to (the next day, even after midnight). */
export function commitmentDay(commitmentFor: IsoDate | null, answeredOn: IsoDate): IsoDate {
  return commitmentFor ?? addDays(answeredOn, 1);
}

/** When a reminder postponed with "Later" comes back. */
export const laterAt = (now: number) => now + LATER_MIN * 60_000;

/** "+4 kg on Bench press since day one" for exercises whose working load went up. */
export function loadGains(
  rows: readonly { name: string; firstKg: number | null; workingKg: number | null }[],
  max = 3,
): string[] {
  return rows
    .flatMap((r) => {
      if (r.firstKg === null || r.workingKg === null) return [];
      const gain = Math.round((r.workingKg - r.firstKg) * 10) / 10;
      return gain > 0 ? [{ gain, text: `+${gain} kg on ${r.name} since day one` }] : [];
    })
    .sort((a, b) => b.gain - a.gain)
    .slice(0, max)
    .map((g) => g.text);
}
