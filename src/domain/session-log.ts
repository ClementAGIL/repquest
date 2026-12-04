/**
 * Turns a finished guided workout into what is stored: one entry per exercise of each planned
 * item (a circuit gives one per station) with its sets, in the order they appear.
 */
import type { DayProgram } from './program';
import type { Block, Feeling, Side } from './types';
import type { WorkoutState } from './workout-state';

export interface SetLogData {
  index: number;
  side: Side | null;
  plannedReps: number | null;
  plannedKg: number | null;
  plannedSeconds: number | null;
  doneReps: number | null;
  doneKg: number | null;
  doneSeconds: number | null;
  repsInReserve: number | null;
  done: boolean;
  doneAt: number | null;
}

export interface ExerciseLogData {
  itemIndex: number;
  exerciseId: string;
  order: number;
  block: Block;
  feeling: Feeling | null;
  isCalibration: boolean;
  sets: SetLogData[];
}

export function sessionLogs(program: DayProgram, workout: WorkoutState): ExerciseLogData[] {
  const logs = new Map<string, ExerciseLogData>();
  workout.steps.forEach((step, i) => {
    const key = `${step.itemIndex}:${step.exerciseId}`;
    const item = program.items[step.itemIndex];
    let log = logs.get(key);
    if (!log) {
      log = {
        itemIndex: step.itemIndex,
        exerciseId: step.exerciseId,
        order: logs.size,
        block: item?.block ?? 1,
        feeling: workout.feelings[step.itemIndex] ?? null,
        isCalibration: false,
        sets: [],
      };
      logs.set(key, log);
    }
    const record = workout.records[i]!;
    log.isCalibration ||= step.isCalibration;
    log.sets.push({
      index: log.sets.length,
      side: step.side,
      plannedReps: step.reps,
      plannedKg: step.loadKg,
      plannedSeconds: step.seconds,
      doneReps: record.done ? record.doneReps : null,
      doneKg: record.done ? record.doneKg : null,
      doneSeconds: record.done ? record.doneSeconds : null,
      repsInReserve: record.repsInReserve,
      done: record.done,
      doneAt: record.doneAt,
    });
  });
  return [...logs.values()];
}

/** True when at least one set of the log was done. */
export const hasDoneSet = (log: ExerciseLogData) => log.sets.some((s) => s.done);
