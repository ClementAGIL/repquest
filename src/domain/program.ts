/**
 * R2: today's program, built in 5-minute blocks from the user's own exercise list.
 * Deterministic: the same inputs (date + validated days) always give the same program.
 */
import { planCardio, type CardioPlan, type CardioState } from './cardio';
import { isLoaded, type ExerciseDef } from './exercise';
import type { MuscleGroup } from './muscles';
import { isolationDay, strengthDay } from './program-days';
import {
  BLOCK_SECONDS,
  prescribe,
  type ExerciseProgress,
  type Prescription,
  type WorkoutSettings,
} from './prescription';
import { hashString, seededRandom, shuffled, type Random } from './random';
import { dayTypeFor } from './rotation';
import type { TrainingRecord } from './training-history';
import type { Block, Category, DayType, EquipmentId, IsoDate } from './types';

export const CIRCUIT_WORK_SEC = 40;
export const CIRCUIT_REST_SEC = 20;
export const CIRCUIT_ROUND_REST_SEC = 60;

/** Cardio machines are planned as cardio, never as circuit stations. */
const CARDIO_MACHINES: readonly EquipmentId[] = [
  'exercise_bike',
  'treadmill',
  'rower',
  'elliptical',
];

export type PlannedItem =
  | { type: 'exercise'; block: Block; exerciseId: string; prescription: Prescription }
  | {
      type: 'circuit';
      block: Block;
      exerciseIds: string[];
      workSec: number;
      restSec: number;
      rounds: number;
      roundRestSec: number;
    }
  | { type: 'cardio'; block: Block; exerciseId: string; plan: CardioPlan };

/** Bumped when the program rules change: a stored program of another format is rebuilt. */
export const PROGRAM_FORMAT = 2;

/** An exercise of the user's list, with the muscles it works (target first). */
export type ProgramExercise = ExerciseDef & { muscles: readonly string[] };

export interface DayProgram {
  format?: number;
  date: IsoDate;
  dayType: DayType;
  /** Isolation day: the muscle groups it turns around. */
  focus?: MuscleGroup[];
  items: PlannedItem[];
  estimatedSec: number;
}

export interface ProgramInput {
  date: IsoDate;
  validatedFullDays: number;
  /** Selected AND unlocked exercises, variant chains already collapsed. */
  exercises: readonly ProgramExercise[];
  progress: ReadonlyMap<string, ExerciseProgress>;
  /** Main exercise of the previous session of each day type (avoid repeating it). */
  lastMainByDayType: Partial<Record<DayType, string>>;
  settings: WorkoutSettings;
  cardio: CardioState;
  includeFinisher: boolean;
  /** Weekly circuit instead of the second cardio day. */
  circuitDay: boolean;
  /** Exercises done in the last two weeks (isolation days rest the muscles). */
  history: readonly TrainingRecord[];
}

const usesCardioMachine = (e: ExerciseDef) =>
  e.requires.some((g) => g.length > 0 && g.every((id) => CARDIO_MACHINES.includes(id)));
const isCardioWork = (e: ExerciseDef) => e.category === 'cardio';

export function buildDayProgram(input: ProgramInput): DayProgram {
  const dayType = dayTypeFor(input.validatedFullDays, input.circuitDay);
  const random = seededRandom(hashString(`${input.date}#${input.validatedFullDays}`));
  let items: PlannedItem[];
  let focus: MuscleGroup[] | undefined;
  switch (dayType) {
    case 'push':
    case 'pull':
    case 'legs':
      items = strengthDay(input, dayType, random);
      break;
    case 'isolation': {
      const day = isolationDay(input, random);
      [items, focus] =
        day.items.length > 0 ? [day.items, day.focus] : [circuitDay(input, random), undefined];
      break;
    }
    case 'circuit':
      items = circuitDay(input, random);
      break;
    case 'cardio':
      items = cardioDay(input, random);
      break;
  }
  return {
    format: PROGRAM_FORMAT,
    date: input.date,
    dayType,
    ...(focus ? { focus } : {}),
    items,
    estimatedSec: items.reduce((s, i) => s + itemSec(i), 0),
  };
}

function circuitDay(input: ProgramInput, random: Random): PlannedItem[] {
  const stations = shuffled(
    input.exercises.filter((e) => !usesCardioMachine(e) && e.kind === 'reps'),
    random,
  ).slice(0, 4);
  if (stations.length === 0) return [];
  const roundSec = stations.length * (CIRCUIT_WORK_SEC + CIRCUIT_REST_SEC);
  const fit = Math.floor(
    (input.settings.plannedMinutes * 60 + CIRCUIT_ROUND_REST_SEC) /
      (roundSec + CIRCUIT_ROUND_REST_SEC),
  );
  return [
    {
      type: 'circuit',
      block: 1,
      exerciseIds: stations.map((e) => e.id),
      workSec: CIRCUIT_WORK_SEC,
      restSec: CIRCUIT_REST_SEC,
      rounds: Math.min(3, Math.max(2, fit)),
      roundRestSec: CIRCUIT_ROUND_REST_SEC,
    },
  ];
}

/** Without any cardio exercise in the list, a cardio day falls back to a circuit. */
function cardioDay(input: ProgramInput, random: Random): PlannedItem[] {
  const machine = shuffled(input.exercises.filter(isCardioWork), random)[0];
  if (!machine) return circuitDay(input, random);
  return [{ type: 'cardio', block: 1, exerciseId: machine.id, plan: planCardio(input.cardio) }];
}

export function itemSec(item: PlannedItem): number {
  switch (item.type) {
    case 'exercise':
      return item.prescription.estimatedSec;
    case 'cardio':
      return Math.round(item.plan.minutes * 60);
    case 'circuit':
      return (
        item.rounds * item.exerciseIds.length * (item.workSec + item.restSec) +
        (item.rounds - 1) * item.roundRestSec
      );
  }
}

/**
 * F4: minimum version (~1 min): one simple, unloaded exercise of today's rotation, one set.
 * It counts for the streak but does not advance the rotation.
 */
export function buildMinimumProgram(input: ProgramInput): DayProgram | null {
  const dayType = dayTypeFor(input.validatedFullDays, input.circuitDay);
  const category: Category =
    dayType === 'legs' ? 'lower' : dayType === 'push' || dayType === 'pull' ? 'upper' : 'core';
  const simple = (e: ExerciseDef) => !isLoaded(e) && !usesCardioMachine(e);
  const random = seededRandom(hashString(`${input.date}#min`));
  const pick =
    shuffled(
      input.exercises.filter((e) => simple(e) && e.category === category),
      random,
    )[0] ?? shuffled(input.exercises.filter(simple), random)[0];
  if (!pick) return null;
  const full = prescribe(pick, input.progress.get(pick.id), input.settings, BLOCK_SECONDS);
  const prescription = {
    ...full,
    sets: 1,
    estimatedSec: Math.round(full.estimatedSec / full.sets),
  };
  return {
    date: input.date,
    dayType,
    items: [{ type: 'exercise', block: 1, exerciseId: pick.id, prescription }],
    estimatedSec: prescription.estimatedSec,
  };
}
