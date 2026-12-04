/**
 * What a finished session earns: day validation, streak, XP and the reward splash (R4, R6, F6).
 * Pure: the repository gathers the history, this decides.
 */
import type { ExerciseLogData } from './session-log';
import { computeStreak } from './streak';
import type { IsoDate } from './types';
import { isDayValidated } from './validation';
import { sessionXp } from './xp';

export type WorkoutMode = 'full' | 'minimum' | 'bonus';

/** Streak lengths that replay the full splash. */
export const STREAK_MILESTONES: readonly number[] = [7, 30, 100];

export interface SessionOutcomeInput {
  mode: WorkoutMode;
  date: IsoDate;
  effectiveSeconds: number;
  minDailyMinutes: number;
  /** Every set of the session, skipped and never-started exercises included. */
  logs: readonly ExerciseLogData[];
  /** Days validated before this session. */
  activeDaysBefore: ReadonlySet<IsoDate>;
  /** A validated full session already earned the full-day bonus on `date`. */
  fullDayAlreadyEarned: boolean;
}

export interface SessionOutcome {
  validated: boolean;
  /** This session validated the day for the first time. */
  firstValidation: boolean;
  xp: number;
  streak: number;
  bestStreak: number;
  /** First validated day ever, new streak record or a milestone: full splash. */
  reward: boolean;
}

/** A minimum version counts only when every one of its sets was done. */
export const minimumCompleted = (logs: readonly ExerciseLogData[]) =>
  logs.length > 0 && logs.every((l) => l.sets.length > 0 && l.sets.every((s) => s.done));

export function sessionOutcome(input: SessionOutcomeInput): SessionOutcome {
  const { mode, date, activeDaysBefore: before } = input;
  const minimalDone = mode === 'minimum' && minimumCompleted(input.logs);
  const validated = isDayValidated(input.effectiveSeconds, input.minDailyMinutes, minimalDone);
  const firstValidation = validated && !before.has(date);
  const streak = computeStreak(validated ? new Set([...before, date]) : before, date);
  const previousBest = computeStreak(before, date).best;
  const reward =
    firstValidation &&
    (before.size === 0 ||
      streak.current > previousBest ||
      STREAK_MILESTONES.includes(streak.current));
  const xp = sessionXp({
    effectiveSeconds: input.effectiveSeconds,
    validatedFullDay: validated && mode === 'full' && !input.fullDayAlreadyEarned,
    streak: streak.current,
  });
  return {
    validated,
    firstValidation,
    xp,
    streak: streak.current,
    bestStreak: streak.best,
    reward,
  };
}
