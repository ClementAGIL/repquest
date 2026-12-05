/**
 * Today's program (F2): built once per day from the user's list and progress, then stored so
 * reopening the app never changes it.
 */
import { and, desc, eq, gte } from 'drizzle-orm';

import { INITIAL_CARDIO_STATE, type CardioState } from '@/domain/cardio';
import { addDays } from '@/domain/dates';
import { collapseVariantChains, isUnlocked } from '@/domain/exercise';
import type { ExerciseProgress } from '@/domain/prescription';
import {
  buildDayProgram,
  buildMinimumProgram,
  PROGRAM_FORMAT,
  type DayProgram,
  type ProgramExercise,
  type ProgramInput,
} from '@/domain/program';
import type { TrainingRecord } from '@/domain/training-history';
import type { DayType, IsoDate } from '@/domain/types';

import type { Database } from './client';
import { equipmentQuery, ownedEquipmentIds } from './equipment-repository';
import { exerciseListQuery } from './exercise-repository';
import { mergeExercise, type ExerciseView } from './exercise-view';
import { getValue, setValue } from './key-value';
import { exercise, exerciseState, session, sessionExercise } from './schema';
import { getActiveVariants, getSettings } from './settings-repository';

/** Every exercise (with the user's edits), by id. */
export function exerciseViews(db: Database): Map<string, ExerciseView> {
  const defaultEndMode = getSettings(db).defaultEndMode;
  return new Map(
    exerciseListQuery(db)
      .all()
      .map((r) => mergeExercise(r.exercise, r.override, defaultEndMode))
      .map((e) => [e.id, e]),
  );
}

/** Selected and unlocked exercises, one per variant chain (the active variant). */
function trainableExercises(db: Database, all: Iterable<ExerciseView>): ProgramExercise[] {
  const owned = ownedEquipmentIds(equipmentQuery(db).all());
  const pool = [...all].filter((e) => e.selected && isUnlocked(e.requires, owned));
  return collapseVariantChains(pool, new Map(Object.entries(getActiveVariants(db))));
}

function progressMap(db: Database): Map<string, ExerciseProgress> {
  return new Map(
    db
      .select()
      .from(exerciseState)
      .all()
      .map((s) => [
        s.exerciseId,
        { targetReps: s.targetReps, targetSeconds: s.targetSeconds, workingKg: s.workingKg },
      ]),
  );
}

/** Main exercise (first of block 1) of the latest full session of each day type. */
function lastMainByDayType(db: Database): Partial<Record<DayType, string>> {
  const rows = db
    .select({ dayType: session.dayType, exerciseId: sessionExercise.exerciseId })
    .from(sessionExercise)
    .innerJoin(session, eq(session.id, sessionExercise.sessionId))
    .where(and(eq(sessionExercise.order, 0), eq(session.minimal, false)))
    .orderBy(desc(session.startedAt))
    .all();
  const out: Partial<Record<DayType, string>> = {};
  for (const r of rows) out[r.dayType] ??= r.exerciseId;
  return out;
}

/** Exercises done in the two weeks before `date`, with their muscles. */
function trainingHistory(db: Database, date: IsoDate): TrainingRecord[] {
  return db
    .select({ date: session.date, category: exercise.category, muscles: exercise.muscles })
    .from(sessionExercise)
    .innerJoin(session, eq(session.id, sessionExercise.sessionId))
    .innerJoin(exercise, eq(exercise.id, sessionExercise.exerciseId))
    .where(gte(session.date, addDays(date, -14)))
    .all()
    .map((r) => ({ date: r.date, category: r.category, muscles: r.muscles ?? [] }));
}

/** Days validated by a full session (not minimal, not bonus): drives the rotation. */
export function validatedFullDays(db: Database): number {
  const dates = db
    .selectDistinct({ date: session.date })
    .from(session)
    .where(and(eq(session.validated, true), eq(session.minimal, false), eq(session.bonus, false)))
    .all();
  return dates.length;
}

/**
 * Rotation index of tomorrow's day: today's day still counts when today is not validated by a
 * full session yet (it is then done today and tomorrow is the next one).
 */
export function nextRotationIndex(db: Database, today: IsoDate): number {
  const doneToday = db
    .select({ id: session.id })
    .from(session)
    .where(
      and(
        eq(session.date, today),
        eq(session.validated, true),
        eq(session.minimal, false),
        eq(session.bonus, false),
      ),
    )
    .get();
  return validatedFullDays(db) + (doneToday ? 0 : 1);
}

export const getCardioState = (db: Database): CardioState =>
  getValue<CardioState>(db, 'cardio_state') ?? INITIAL_CARDIO_STATE;

export function programInput(db: Database, date: IsoDate): ProgramInput {
  const settings = getSettings(db);
  return {
    date,
    validatedFullDays: validatedFullDays(db),
    exercises: trainableExercises(db, exerciseViews(db).values()),
    progress: progressMap(db),
    lastMainByDayType: lastMainByDayType(db),
    settings: settings.workout,
    cardio: getCardioState(db),
    includeFinisher: settings.finisherEnabled,
    circuitDay: settings.circuitDay,
    history: trainingHistory(db, date),
  };
}

/** Today's program: the stored one for `date`, or a new one built and stored. */
export function getDayProgram(db: Database, date: IsoDate): DayProgram {
  const stored = getValue<DayProgram>(db, 'day_program');
  if (stored?.date === date && stored.format === PROGRAM_FORMAT) return stored;
  const program = buildDayProgram(programInput(db, date));
  setValue(db, 'day_program', program);
  return program;
}

/** Rebuilds today's program (after the user changed their list or equipment). */
export function rebuildDayProgram(db: Database, date: IsoDate): DayProgram {
  const program = buildDayProgram(programInput(db, date));
  setValue(db, 'day_program', program);
  return program;
}

export const getMinimumProgram = (db: Database, date: IsoDate) =>
  buildMinimumProgram(programInput(db, date));
