/** Display text for past sessions (Progress › Sessions). */
import { weekdayOf } from '@/domain/dates';
import type { CardioMode, Feeling, IsoDate, Side } from '@/domain/types';

import { formatKg, formatNumber, shortDate, weekdayName } from './format';

export const FEELING_LABELS: Record<Feeling, string> = {
  1: 'Too easy',
  2: 'Easy',
  3: 'Just right',
  4: 'Hard',
  5: 'Too hard',
};

export interface DoneSet {
  index: number;
  side: Side | null;
  doneReps: number | null;
  doneKg: number | null;
  doneSeconds: number | null;
}

/** "Fri 5 Dec". */
export const dayDate = (date: IsoDate) =>
  `${weekdayName(weekdayOf(date)).slice(0, 3)} ${shortDate(date)}`;

const valueOf = (s: DoneSet) => s.doneSeconds ?? s.doneReps;

/** One set (both sides of a per-side set): "8", "8/7" when the sides differ. */
function setValue(sides: DoneSet[]): string {
  const values = [...new Set(sides.map((s) => valueOf(s) ?? 0))];
  return values.join('/');
}

/**
 * Done sets of one exercise, grouped by load: "20 kg: 8, 8, 7 reps", "12, 10 reps per side",
 * "30, 30 s". Per-side sets count once (both sides).
 */
export function setsText(sets: readonly DoneSet[]): string {
  if (sets.length === 0) return 'No set done';
  const timed = sets.some((s) => s.doneSeconds !== null);
  const perSide = sets.some((s) => s.side !== null);
  const bySet = new Map<number, DoneSet[]>();
  for (const s of sets) bySet.set(s.index, [...(bySet.get(s.index) ?? []), s]);
  const groups: { kg: number | null; values: string[] }[] = [];
  for (const sides of bySet.values()) {
    const kg = sides[0]!.doneKg;
    const last = groups.at(-1);
    if (last && last.kg === kg) last.values.push(setValue(sides));
    else groups.push({ kg, values: [setValue(sides)] });
  }
  const unit = `${timed ? 's' : 'reps'}${perSide ? ' per side' : ''}`;
  return groups
    .map((g) => `${g.kg !== null ? `${formatKg(g.kg)}: ` : ''}${g.values.join(', ')} ${unit}`)
    .join(' · ');
}

export interface CardioLogText {
  minutes: number;
  mode: CardioMode;
  workSec: number | null;
  restSec: number | null;
  rounds: number | null;
  distanceKm: number | null;
}

/** "20 min steady · 4.5 km", "6 × 30 s hard / 30 s easy". */
export function cardioLogText(log: CardioLogText): string {
  const main =
    log.mode === 'intervals' && log.rounds && log.workSec
      ? `${log.rounds} × ${log.workSec} s hard / ${log.restSec ?? 0} s easy`
      : `${formatNumber(log.minutes, 1)} min steady`;
  return log.distanceKm ? `${main} · ${formatNumber(log.distanceKm, 1)} km` : main;
}
