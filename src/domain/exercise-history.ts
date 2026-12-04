/** F6: per-exercise history (load × reps per session, estimated 1RM, record, volume). */
import { estimateOneRepMax, isReliableEstimate } from './calibration';
import type { IsoDate } from './types';

export interface HistorySet {
  sessionId: string;
  date: IsoDate;
  doneReps: number | null;
  doneKg: number | null;
  doneSeconds: number | null;
}

export interface HistorySession {
  date: IsoDate;
  /** "10 kg × 8", "8 reps" or "45 s" per done set. */
  sets: string[];
  /** Best Epley estimate of the session, when reliable (loaded sets of 3–12 reps). */
  oneRepMaxKg: number | null;
  /** Sum of load × reps (kg). */
  volumeKg: number;
}

export interface ExerciseHistory {
  sessions: HistorySession[];
  bestKg: number | null;
  bestReps: number | null;
  bestOneRepMaxKg: number | null;
}

const round1 = (x: number) => Math.round(x * 10) / 10;

function setText(s: HistorySet): string {
  if (s.doneSeconds !== null && s.doneReps === null) return `${s.doneSeconds} s`;
  if (s.doneKg !== null && s.doneKg > 0) return `${s.doneKg} kg × ${s.doneReps ?? 0}`;
  return `${s.doneReps ?? 0} reps`;
}

/** Sets in chronological order → one entry per session, newest first. */
export function exerciseHistory(sets: readonly HistorySet[]): ExerciseHistory {
  const bySession = new Map<string, HistorySet[]>();
  for (const s of sets) bySession.set(s.sessionId, [...(bySession.get(s.sessionId) ?? []), s]);
  const sessions = [...bySession.values()].map((list): HistorySession => {
    const estimates = list
      .filter((s) => s.doneKg && s.doneReps && isReliableEstimate(s.doneReps))
      .map((s) => estimateOneRepMax(s.doneKg!, s.doneReps!));
    return {
      date: list[0]!.date,
      sets: list.map(setText),
      oneRepMaxKg: estimates.length > 0 ? round1(Math.max(...estimates)) : null,
      volumeKg: round1(list.reduce((sum, s) => sum + (s.doneKg ?? 0) * (s.doneReps ?? 0), 0)),
    };
  });
  const max = (values: (number | null)[]) => {
    const real = values.filter((v): v is number => v !== null && v > 0);
    return real.length > 0 ? Math.max(...real) : null;
  };
  return {
    sessions: sessions.reverse(),
    bestKg: max(sets.map((s) => s.doneKg)),
    bestReps: max(sets.map((s) => s.doneReps)),
    bestOneRepMaxKg: max(sessions.map((s) => s.oneRepMaxKg)),
  };
}
