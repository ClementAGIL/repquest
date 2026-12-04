/** Stores a finished workout and applies what it changes: progression, variants, cardio, XP. */
import { randomUUID } from 'expo-crypto';
import { eq } from 'drizzle-orm';

import { nextCardioState } from '@/domain/cardio';
import { neighbourVariant } from '@/domain/exercise';
import { EMPTY_STATE, exerciseOutcome } from '@/domain/exercise-outcome';
import type { DayProgram } from '@/domain/program';
import { hasDoneSet, sessionLogs, type ExerciseLogData } from '@/domain/session-log';
import { computeStreak } from '@/domain/streak';
import type { CardioMachine, Implement, IsoDate } from '@/domain/types';
import { isDayValidated } from '@/domain/validation';
import { effectiveSeconds, type WorkoutState } from '@/domain/workout-machine';
import { sessionXp } from '@/domain/xp';
import { IMPLEMENT_EQUIPMENT } from '@/domain/equipment';

import type { Database } from './client';
import { equipmentQuery, platesQuery } from './equipment-repository';
import type { ExerciseView } from './exercise-view';
import { setValue } from './key-value';
import { exerciseViews, getCardioState } from './program-repository';
import { cardioLog, exerciseState, session, sessionExercise, setLog } from './schema';
import { saveActiveVariants, getSettings } from './settings-repository';
import { activeDays, totalXp } from './stats-repository';

export type WorkoutMode = 'full' | 'minimum' | 'bonus';

export interface SessionSummary {
  validated: boolean;
  /** This session validated the day for the first time. */
  firstValidation: boolean;
  effectiveSeconds: number;
  xp: number;
  streak: number;
  bestStreak: number;
  /** First validated day, new streak record or a 7 / 30 / 100-day milestone: full splash. */
  reward: boolean;
  messages: string[];
}

const STREAK_MILESTONES = [7, 30, 100];

const CARDIO_MACHINES: readonly CardioMachine[] = [
  'exercise_bike',
  'treadmill',
  'jump_rope',
  'rower',
  'elliptical',
];
const machineOf = (def: ExerciseView | undefined) =>
  def?.requires
    .flat()
    .find((id): id is CardioMachine => CARDIO_MACHINES.includes(id as CardioMachine));

export function saveSession(
  db: Database,
  input: {
    mode: WorkoutMode;
    program: DayProgram;
    workout: WorkoutState;
    startedAt: number;
    now: number;
    date: IsoDate;
  },
): SessionSummary {
  const { mode, program, workout, now, date } = input;
  const logs = sessionLogs(program, workout).filter(hasDoneSet);
  const seconds = effectiveSeconds(workout, now);
  const minimalDone =
    mode === 'minimum' && logs.length > 0 && logs.every((l) => l.sets.every((s) => s.done));
  const validated = isDayValidated(seconds, getSettings(db).minDailyMinutes, minimalDone);
  const before = activeDays(db);
  const firstValidation = validated && !before.has(date);
  const days = validated ? new Set([...before, date]) : before;
  const streak = computeStreak(days, date);
  const previousBest = computeStreak(before, date).best;
  const reward =
    firstValidation &&
    (before.size === 0 ||
      streak.current > previousBest ||
      STREAK_MILESTONES.includes(streak.current));
  const xp = sessionXp({
    effectiveSeconds: seconds,
    validatedFullDay: firstValidation && mode === 'full',
    streak: streak.current,
  });
  const messages: string[] = [];

  // Synchronous connection: every write below runs inside this transaction.
  db.transaction(() => {
    const sessionId = randomUUID();
    db.insert(session)
      .values({
        id: sessionId,
        date,
        dayType: program.dayType,
        startedAt: input.startedAt,
        finishedAt: now,
        effectiveSeconds: seconds,
        validated,
        minimal: mode === 'minimum',
        bonus: mode === 'bonus',
      })
      .run();
    const defs = exerciseViews(db);
    for (const log of logs) writeLog(db, sessionId, log, program, defs);
    messages.push(...applyOutcomes(db, logs, program, defs, date, now));
    setValue(db, 'xp_total', totalXp(db) + xp);
  });

  return {
    validated,
    firstValidation,
    effectiveSeconds: seconds,
    xp,
    streak: streak.current,
    bestStreak: streak.best,
    reward,
    messages,
  };
}

function writeLog(
  db: Database,
  sessionId: string,
  log: ExerciseLogData,
  program: DayProgram,
  defs: Map<string, ExerciseView>,
) {
  const id = randomUUID();
  db.insert(sessionExercise)
    .values({
      id,
      sessionId,
      exerciseId: log.exerciseId,
      order: log.order,
      block: log.block,
      feeling: log.feeling,
      isCalibration: log.isCalibration,
    })
    .run();
  db.insert(setLog)
    .values(log.sets.map((s) => ({ ...s, id: randomUUID(), sessionExerciseId: id })))
    .run();
  const item = program.items[log.itemIndex];
  const machine = machineOf(defs.get(log.exerciseId));
  if (item?.type === 'cardio' && machine) {
    const done = log.sets.filter((s) => s.done).reduce((sum, s) => sum + (s.doneSeconds ?? 0), 0);
    const plan = item.plan;
    db.insert(cardioLog)
      .values({
        sessionExerciseId: id,
        machine,
        minutes: done / 60,
        mode: plan.mode,
        workSec: plan.mode === 'intervals' ? plan.workSec : null,
        restSec: plan.mode === 'intervals' ? plan.restSec : null,
        rounds: plan.mode === 'intervals' ? plan.rounds : null,
      })
      .run();
  }
}

function applyOutcomes(
  db: Database,
  logs: ExerciseLogData[],
  program: DayProgram,
  defs: Map<string, ExerciseView>,
  date: IsoDate,
  now: number,
): string[] {
  const messages: string[] = [];
  const equipment = new Map(
    equipmentQuery(db)
      .all()
      .map((r) => [r.id, r]),
  );
  const ctx = {
    inventory: platesQuery(db).all(),
    emptyKgOf: (i: Implement) => equipment.get(IMPLEMENT_EQUIPMENT[i])?.emptyKg ?? 0,
    date,
    now,
  };
  for (const log of logs) {
    const item = program.items[log.itemIndex];
    const def = defs.get(log.exerciseId);
    if (!def) continue;
    if (item?.type === 'cardio' && item.block !== 'finisher' && log.feeling) {
      setValue(
        db,
        'cardio_state',
        nextCardioState(getCardioState(db), item.plan.mode, log.feeling),
      );
      continue;
    }
    if (item?.type !== 'exercise') continue;
    const stored = db
      .select()
      .from(exerciseState)
      .where(eq(exerciseState.exerciseId, def.id))
      .get();
    const outcome = exerciseOutcome(def, log, stored ?? EMPTY_STATE, ctx);
    if (!outcome) continue;
    db.insert(exerciseState)
      .values({ exerciseId: def.id, ...outcome.state })
      .onConflictDoUpdate({ target: exerciseState.exerciseId, set: outcome.state })
      .run();
    if (outcome.message) messages.push(outcome.message);
    if (outcome.variantStep !== 0 && def.variantChain) {
      const members = [...defs.values()].filter((e) => e.variantChain === def.variantChain);
      const next = neighbourVariant(def, members, outcome.variantStep);
      if (next) {
        saveActiveVariants(db, { [def.variantChain]: next.id });
        const nextTarget = { exerciseId: next.id, targetReps: outcome.state.targetReps };
        db.insert(exerciseState).values(nextTarget).onConflictDoNothing().run();
        messages.push(`Next time: ${next.name}.`);
      }
    }
  }
  return messages;
}
