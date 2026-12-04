/**
 * Flattens a day program into the ordered list of steps the guided workout walks through:
 * one step per set (per side for unilateral moves), per circuit station, per interval.
 */
import type { ExerciseDef } from './exercise';
import type { PlannedItem } from './program';
import type { Prescription } from './prescription';
import type { SetEndMode, Side } from './types';

/** Transition between the left and right side of a unilateral set. */
export const SIDE_SWITCH_SEC = 10;

/** How a step ends: user taps "Set done", a tempo beeps every rep, or a countdown runs out. */
export type StepEnd = SetEndMode | 'timed';

export interface WorkoutStep {
  itemIndex: number;
  exerciseId: string;
  setIndex: number;
  side: Side | null;
  reps: number | null;
  seconds: number | null;
  loadKg: number | null;
  end: StepEnd;
  tempoSecPerRep: number | null;
  /** Rest after this step (0 = none). After the last step of an item: the transition rest. */
  restAfterSec: number;
  /** The next step starts by itself after the rest (circuits, intervals, side switch). */
  autoStartNext: boolean;
  isCalibration: boolean;
  lastOfItem: boolean;
}

type Lookup = (id: string) => ExerciseDef | undefined;

function setSteps(
  item: Extract<PlannedItem, { type: 'exercise' }>,
  itemIndex: number,
  def: ExerciseDef | undefined,
  secPerRepDefault: number,
): WorkoutStep[] {
  const p: Prescription = item.prescription;
  const timed = p.seconds !== null;
  const end: StepEnd = timed ? 'timed' : (def?.endMode ?? 'manual');
  const sides: (Side | null)[] = def?.perSide ? ['L', 'R'] : [null];
  const steps: WorkoutStep[] = [];
  for (let set = 0; set < p.sets; set++) {
    sides.forEach((side, s) => {
      const lastSide = s === sides.length - 1;
      steps.push({
        itemIndex,
        exerciseId: item.exerciseId,
        setIndex: set,
        side,
        reps: p.reps,
        seconds: p.seconds,
        loadKg: p.loadKg,
        end,
        tempoSecPerRep: end === 'tempo' ? (def?.tempoSecPerRep ?? secPerRepDefault) : null,
        restAfterSec: lastSide ? p.restSec : SIDE_SWITCH_SEC,
        autoStartNext: !lastSide,
        isCalibration: p.isCalibration && set === 0,
        lastOfItem: false,
      });
    });
  }
  return steps;
}

function circuitSteps(item: Extract<PlannedItem, { type: 'circuit' }>, itemIndex: number) {
  const steps: WorkoutStep[] = [];
  for (let round = 0; round < item.rounds; round++) {
    item.exerciseIds.forEach((exerciseId, i) => {
      const lastStation = i === item.exerciseIds.length - 1;
      steps.push({
        ...timedStep(itemIndex, exerciseId, round, item.workSec),
        restAfterSec: lastStation ? item.roundRestSec : item.restSec,
        autoStartNext: true,
      });
    });
  }
  return steps;
}

function cardioSteps(item: Extract<PlannedItem, { type: 'cardio' }>, itemIndex: number) {
  const { plan } = item;
  if (plan.mode === 'endurance') {
    return [{ ...timedStep(itemIndex, item.exerciseId, 0, Math.round(plan.minutes * 60)) }];
  }
  return Array.from({ length: plan.rounds }, (_, round) => ({
    ...timedStep(itemIndex, item.exerciseId, round, plan.workSec),
    restAfterSec: plan.restSec,
    autoStartNext: round < plan.rounds - 1,
  }));
}

function timedStep(itemIndex: number, exerciseId: string, setIndex: number, seconds: number) {
  return {
    itemIndex,
    exerciseId,
    setIndex,
    side: null,
    reps: null,
    seconds,
    loadKg: null,
    end: 'timed' as const,
    tempoSecPerRep: null,
    restAfterSec: 0,
    autoStartNext: false,
    isCalibration: false,
    lastOfItem: false,
  };
}

export function toWorkoutSteps(
  items: readonly PlannedItem[],
  lookup: Lookup,
  secPerRepDefault = 3,
): WorkoutStep[] {
  const steps = items.flatMap((item, i) => {
    const out =
      item.type === 'exercise'
        ? setSteps(item, i, lookup(item.exerciseId), secPerRepDefault)
        : item.type === 'circuit'
          ? circuitSteps(item, i)
          : cardioSteps(item, i);
    const last = out[out.length - 1];
    if (last) {
      last.lastOfItem = true;
      last.autoStartNext = false;
    }
    return out;
  });
  return steps;
}
