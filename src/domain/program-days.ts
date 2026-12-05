/**
 * R2 (2026-12-05): strength days (push, pull, legs and core) and isolation days, built from the
 * user's own list. At least 3 exercises; sets fit the planned time.
 */
import { finisherPlan } from './cardio';
import { isLoaded } from './exercise';
import { splitOf, targetGroupsOf, type MuscleGroup, type TrainingSplit } from './muscles';
import { prescribe } from './prescription';
import type { PlannedItem, ProgramExercise, ProgramInput } from './program';
import { shuffled, type Random } from './random';
import { lastTrainedByGroup, restedFirst } from './training-history';
import type { Block } from './types';

/** Exercises of a strength day: 3, or 4 when 25 minutes or more are planned. */
export const strengthCount = (plannedMinutes: number) => (plannedMinutes >= 25 ? 4 : 3);
export const ISOLATION_COUNT = 4;
/** Exercises per muscle group on an isolation day. */
const PER_GROUP = 2;

/** Higher = more important for progression: loaded compound > loaded > bodyweight. */
const priority = (e: ProgramExercise) => (isLoaded(e) ? (e.compound ? 2 : 1) : 0);

/**
 * Muscles a strength day always works, in this order (each entry: any of its groups). The
 * remaining places go to the day's other muscles.
 */
const REQUIRED: Record<'push' | 'pull' | 'legs', readonly (readonly MuscleGroup[])[]> = {
  push: [['chest'], ['triceps']],
  pull: [['upper_back', 'lats'], ['biceps']],
  legs: [],
};

/**
 * Picks up to `count` exercises: first the strongest one for each required muscle (the first
 * pick is not `avoidId`, the previous main, when another one fits), then preferably one per
 * muscle not covered yet. Loaded compound lifts come first in the result.
 */
export function pickCovering(
  pool: readonly ProgramExercise[],
  count: number,
  avoidId: string | undefined,
  random: Random,
  required: readonly (readonly MuscleGroup[])[] = [],
): ProgramExercise[] {
  const order = shuffled(pool, random);
  const chosen: ProgramExercise[] = [];
  const covered = new Set<MuscleGroup>();
  const add = (e: ProgramExercise) => {
    chosen.push(e);
    for (const g of targetGroupsOf(e.muscles)) covered.add(g);
  };
  const best = (score: (e: ProgramExercise) => number | null) => {
    const open = order.filter((e) => !chosen.includes(e) && score(e) !== null);
    const allowed =
      chosen.length === 0 && open.length > 1 ? open.filter((e) => e.id !== avoidId) : open;
    let top: ProgramExercise | undefined;
    for (const e of allowed) if (!top || score(e)! > score(top)!) top = e;
    return top;
  };

  for (const groups of required) {
    if (chosen.length >= count) break;
    if (groups.some((g) => covered.has(g))) continue;
    const e = best((x) =>
      targetGroupsOf(x.muscles).some((g) => groups.includes(g)) ? priority(x) : null,
    );
    if (e) add(e);
  }
  while (chosen.length < count) {
    const e = best((x) => {
      const groups = targetGroupsOf(x.muscles);
      const fresh = groups.length > 0 && groups.every((g) => !covered.has(g));
      return (fresh ? 10 : 0) + priority(x);
    });
    if (!e) break;
    add(e);
  }
  // Stable: among equals, the pick order stays.
  return chosen.sort((a, b) => priority(b) - priority(a));
}

function exerciseItems(
  chosen: readonly ProgramExercise[],
  input: ProgramInput,
  count: number,
): PlannedItem[] {
  const budgetSec = Math.round((input.settings.plannedMinutes * 60) / count);
  return chosen.map((e, i) => ({
    type: 'exercise',
    block: (i + 1) as Block,
    exerciseId: e.id,
    prescription: prescribe(e, input.progress.get(e.id), input.settings, budgetSec),
  }));
}

const ofSplit = (input: ProgramInput, split: TrainingSplit) =>
  input.exercises.filter((e) => splitOf(e) === split);

/** Push or pull: the day's muscles. Legs: leg exercises, then one core exercise. */
export function strengthDay(
  input: ProgramInput,
  dayType: 'push' | 'pull' | 'legs',
  random: Random,
): PlannedItem[] {
  const count = strengthCount(input.settings.plannedMinutes);
  const avoid = input.lastMainByDayType[dayType];
  let chosen: ProgramExercise[];
  if (dayType === 'legs') {
    const core = ofSplit(input, 'core');
    const legs = pickCovering(
      ofSplit(input, 'legs'),
      count - (core.length > 0 ? 1 : 0),
      avoid,
      random,
    );
    chosen = [...legs, ...pickCovering(core, count - legs.length, undefined, random)];
  } else {
    chosen = pickCovering(ofSplit(input, dayType), count, avoid, random, REQUIRED[dayType]);
  }
  const items = exerciseItems(chosen, input, count);
  const finisher = shuffled(
    input.exercises.filter((e) => e.category === 'cardio'),
    random,
  )[0];
  if (items.length > 0 && input.includeFinisher && finisher) {
    items.push({
      type: 'cardio',
      block: 'finisher',
      exerciseId: finisher.id,
      plan: finisherPlan(),
    });
  }
  return items;
}

/**
 * Isolation: single-joint exercises of the most rested muscle groups, two per group, so each
 * isolation day turns around different muscles.
 */
export function isolationDay(
  input: ProgramInput,
  random: Random,
): { items: PlannedItem[]; focus: MuscleGroup[] } {
  const byGroup = new Map<MuscleGroup, ProgramExercise[]>();
  for (const e of shuffled(input.exercises, random)) {
    if (e.compound || splitOf(e) === null) continue;
    for (const g of targetGroupsOf(e.muscles)) byGroup.set(g, [...(byGroup.get(g) ?? []), e]);
  }
  const groups = restedFirst(
    [...byGroup.keys()],
    lastTrainedByGroup(input.history),
    input.date,
    random,
  );
  const chosen: ProgramExercise[] = [];
  const focus: MuscleGroup[] = [];
  for (const g of groups) {
    const room = ISOLATION_COUNT - chosen.length;
    if (room <= 0) break;
    const picks = (byGroup.get(g) ?? [])
      .filter((e) => !chosen.includes(e))
      .slice(0, Math.min(PER_GROUP, room));
    if (picks.length === 0) continue;
    chosen.push(...picks);
    focus.push(g);
  }
  return { items: exerciseItems(chosen, input, ISOLATION_COUNT), focus };
}
