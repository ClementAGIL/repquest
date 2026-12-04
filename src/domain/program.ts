/**
 * R2: today's program, built in 5-minute blocks from the user's own exercise list.
 * Deterministic: the same inputs (date + validated days) always give the same program.
 */
import { finisherPlan, planCardio, type CardioPlan, type CardioState } from './cardio';
import { isLoaded, type ExerciseDef } from './exercise';
import {
  BLOCK_SECONDS,
  prescribe,
  type ExerciseProgress,
  type Prescription,
  type WorkoutSettings,
} from './prescription';
import { hashString, seededRandom, shuffled, type Random } from './random';
import { dayTypeFor } from './rotation';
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

export interface DayProgram {
  date: IsoDate;
  dayType: DayType;
  items: PlannedItem[];
  estimatedSec: number;
}

export interface ProgramInput {
  date: IsoDate;
  validatedFullDays: number;
  /** Selected AND unlocked exercises, variant chains already collapsed. */
  exercises: readonly ExerciseDef[];
  progress: ReadonlyMap<string, ExerciseProgress>;
  /** Main exercise of the previous session of each day type (avoid repeating it). */
  lastMainByDayType: Partial<Record<DayType, string>>;
  settings: WorkoutSettings;
  cardio: CardioState;
  includeFinisher: boolean;
}

const usesCardioMachine = (e: ExerciseDef) =>
  e.requires.some((g) => g.length > 0 && g.every((id) => CARDIO_MACHINES.includes(id)));
const isCardioWork = (e: ExerciseDef) => e.category === 'cardio';

/** Higher = more important for progression: loaded compound > loaded > bodyweight. */
const priority = (e: ExerciseDef) => (isLoaded(e) ? (e.compound ? 2 : 1) : 0);

function pickMain(pool: ExerciseDef[], avoidId: string | undefined, random: Random) {
  const fresh = pool.filter((e) => e.id !== avoidId);
  const candidates = fresh.length > 0 ? fresh : pool;
  const best = Math.max(...candidates.map(priority));
  return shuffled(
    candidates.filter((e) => priority(e) === best),
    random,
  )[0];
}

export function buildDayProgram(input: ProgramInput): DayProgram {
  const dayType = dayTypeFor(input.validatedFullDays);
  const random = seededRandom(hashString(`${input.date}#${input.validatedFullDays}`));
  const items =
    dayType === 'circuit'
      ? circuitDay(input, random)
      : dayType === 'cardio'
        ? cardioDay(input, random)
        : strengthDay(input, dayType, random);
  return {
    date: input.date,
    dayType,
    items,
    estimatedSec: items.reduce((s, i) => s + itemSec(i), 0),
  };
}

function blockCount(settings: WorkoutSettings) {
  return Math.min(3, Math.max(1, Math.round(settings.plannedMinutes / 5)));
}

function strengthDay(input: ProgramInput, dayType: DayType, random: Random): PlannedItem[] {
  const category: Category = dayType === 'lower' ? 'lower' : 'upper';
  const pool = input.exercises.filter((e) => e.category === category);
  const core = shuffled(
    input.exercises.filter((e) => e.category === 'core'),
    random,
  );
  const blocks = blockCount(input.settings);
  const chosen: ExerciseDef[] = [];

  const main = pickMain(pool, input.lastMainByDayType[dayType], random);
  if (main) chosen.push(main);
  if (blocks >= 2) {
    const second = pickMain(
      pool.filter((e) => e.id !== main?.id),
      undefined,
      random,
    );
    if (second) chosen.push(second);
  }
  if (blocks >= 3) {
    const third =
      core[0] ??
      shuffled(
        pool.filter((e) => !chosen.includes(e)),
        random,
      )[0];
    if (third) chosen.push(third);
  }

  const items: PlannedItem[] = chosen.map((e, i) => ({
    type: 'exercise',
    block: (i + 1) as 1 | 2 | 3,
    exerciseId: e.id,
    prescription: prescribe(e, input.progress.get(e.id), input.settings),
  }));
  const finisher = shuffled(input.exercises.filter(isCardioWork), random)[0];
  if (input.includeFinisher && finisher) {
    items.push({
      type: 'cardio',
      block: 'finisher',
      exerciseId: finisher.id,
      plan: finisherPlan(),
    });
  }
  return items;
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
  const dayType = dayTypeFor(input.validatedFullDays);
  const category: Category = dayType === 'lower' ? 'lower' : dayType === 'upper' ? 'upper' : 'core';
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
