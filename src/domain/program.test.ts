import { makeExercise } from './__fixtures__/exercises';
import { INITIAL_CARDIO_STATE } from './cardio';
import type { ExerciseDef } from './exercise';
import { DEFAULT_WORKOUT_SETTINGS } from './prescription';
import {
  buildDayProgram,
  buildMinimumProgram,
  itemSec,
  type DayProgram,
  type ProgramExercise,
  type ProgramInput,
} from './program';

const ex = (patch: Partial<ExerciseDef> & Pick<ExerciseDef, 'id'>, muscles: string[]) => ({
  ...makeExercise(patch),
  muscles,
});
const loaded = { implement: 'barbell', compound: true, repMin: 6, repMax: 10 } as const;
const dumbbell = { implement: 'dumbbell_pair', repMin: 10, repMax: 15 } as const;

const bench = ex({ id: 'bench', ...loaded }, ['chest', 'triceps']);
const press = ex({ id: 'press', ...loaded }, ['shoulders', 'triceps']);
const incline = ex({ id: 'incline', ...loaded }, ['upper chest', 'shoulders']);
const extension = ex({ id: 'extension', ...dumbbell }, ['triceps']);
const raise = ex({ id: 'raise', ...dumbbell }, ['shoulders']);
const row = ex({ id: 'row', ...loaded }, ['upper back', 'lats', 'biceps']);
const pullover = ex({ id: 'pullover', ...loaded }, ['lats', 'chest']);
const curl = ex({ id: 'curl', ...dumbbell }, ['biceps', 'forearms']);
const hammer = ex({ id: 'hammer', ...dumbbell }, ['biceps']);
const reverseFly = ex({ id: 'reverse-fly', ...dumbbell }, ['rear shoulders', 'upper back']);
const pushup = ex({ id: 'pushup' }, ['chest', 'triceps']);
const squat = ex({ id: 'squat', category: 'lower', ...loaded }, ['quads', 'glutes']);
const rdl = ex({ id: 'rdl', category: 'lower', ...loaded }, ['hamstrings', 'glutes']);
const lunge = ex({ id: 'lunge', category: 'lower', perSide: true }, ['quads', 'glutes']);
const calf = ex({ id: 'calf', category: 'lower', ...dumbbell }, ['calves']);
const plank = ex(
  {
    id: 'plank',
    category: 'core',
    kind: 'time',
    repMin: null,
    repMax: null,
    secondsMin: 20,
    secondsMax: 60,
  },
  ['abs'],
);
const crunch = ex({ id: 'crunch', category: 'core' }, ['abs']);
const bike = ex({ id: 'bike', category: 'cardio', kind: 'time', requires: [['exercise_bike']] }, [
  'legs',
  'heart',
]);

const ALL: ProgramExercise[] = [
  bench,
  press,
  incline,
  extension,
  raise,
  row,
  pullover,
  curl,
  hammer,
  reverseFly,
  pushup,
  squat,
  rdl,
  lunge,
  calf,
  plank,
  crunch,
  bike,
];

/** Rotation: push, legs, cardio, pull, isolation, cardio, isolation. */
const DAY = { push: 0, legs: 1, cardio: 2, pull: 3, isolation: 4, cardio2: 5 } as const;

const input = (patch: Partial<ProgramInput> = {}): ProgramInput => ({
  date: '2026-12-10',
  validatedFullDays: 0,
  exercises: ALL,
  progress: new Map(),
  lastMainByDayType: {},
  settings: DEFAULT_WORKOUT_SETTINGS,
  cardio: INITIAL_CARDIO_STATE,
  includeFinisher: true,
  circuitDay: false,
  history: [],
  ...patch,
});

const ids = (p: DayProgram) =>
  p.items.flatMap((i) => (i.type === 'circuit' ? i.exerciseIds : [i.exerciseId]));

describe('buildDayProgram', () => {
  it('is deterministic for the same day and validated count', () => {
    expect(buildDayProgram(input())).toEqual(buildDayProgram(input()));
  });

  it('builds a push day: a main compound, then the other push muscles, then a finisher', () => {
    const p = buildDayProgram(input());
    expect(p.dayType).toBe('push');
    expect(p.items.map((i) => i.block)).toEqual([1, 2, 3, 'finisher']);
    const [first, second, third, finisher] = ids(p);
    expect(['bench', 'press', 'incline']).toContain(first);
    // Chest, shoulders and triceps are covered: never two exercises of the same target muscle.
    expect(new Set([first, second, third]).size).toBe(3);
    expect([first, second, third]).toContain('extension');
    expect(finisher).toBe('bike');
  });

  it('builds a pull day with back, biceps and rear shoulders only', () => {
    const p = buildDayProgram(input({ validatedFullDays: DAY.pull }));
    expect(p.dayType).toBe('pull');
    const strength = ids(p).slice(0, 3);
    for (const id of strength) {
      expect(['row', 'pullover', 'curl', 'hammer', 'reverse-fly']).toContain(id);
    }
    expect(['row', 'pullover']).toContain(strength[0]);
  });

  it('always works chest and triceps on push days, back and biceps on pull days', () => {
    const targets = (p: DayProgram) => ids(p).map((id) => ALL.find((e) => e.id === id)!.muscles[0]);
    for (let day = 0; day < 10; day++) {
      const date = `2026-12-${10 + day}`;
      const push = targets(buildDayProgram(input({ date, validatedFullDays: DAY.push + 7 * day })));
      expect(push).toEqual(expect.arrayContaining(['triceps']));
      expect(push.some((m) => m === 'chest' || m === 'upper chest')).toBe(true);
      const pull = targets(buildDayProgram(input({ date, validatedFullDays: DAY.pull + 7 * day })));
      expect(pull.some((m) => m === 'upper back' || m === 'lats')).toBe(true);
      expect(pull).toEqual(expect.arrayContaining(['biceps']));
    }
  });

  it('puts the loaded compound lifts first', () => {
    const p = buildDayProgram(input({ validatedFullDays: DAY.pull, includeFinisher: false }));
    const compound = ids(p).map((id) => ALL.find((e) => e.id === id)!.compound);
    expect(compound[0]).toBe(true);
    // Never a compound lift after a single-joint one.
    const firstSingle = compound.indexOf(false);
    if (firstSingle >= 0) expect(compound.slice(firstSingle)).not.toContain(true);
  });

  it('builds a legs day: leg exercises, then one core exercise', () => {
    const p = buildDayProgram(input({ validatedFullDays: DAY.legs, includeFinisher: false }));
    expect(p.dayType).toBe('legs');
    const [a, b, core] = ids(p);
    expect(['squat', 'rdl']).toContain(a);
    expect(['squat', 'rdl', 'lunge', 'calf']).toContain(b);
    expect(['plank', 'crunch']).toContain(core);
  });

  it('plans 4 exercises from 25 planned minutes', () => {
    const settings = { ...DEFAULT_WORKOUT_SETTINGS, plannedMinutes: 25 };
    const p = buildDayProgram(input({ settings, includeFinisher: false }));
    expect(p.items.map((i) => i.block)).toEqual([1, 2, 3, 4]);
  });

  it('does not repeat the previous main of the same day type when possible', () => {
    for (const last of ['bench', 'press', 'incline']) {
      const p = buildDayProgram(input({ lastMainByDayType: { push: last } }));
      expect(ids(p)[0]).not.toBe(last);
    }
  });

  it('builds an isolation day around the most rested muscle groups, two exercises each', () => {
    const history = [
      // Trained yesterday: not rested.
      { date: '2026-12-09', category: 'upper' as const, muscles: ['biceps'] },
      { date: '2026-12-09', category: 'upper' as const, muscles: ['upper back'] },
      // Trained 3 days ago: rested.
      { date: '2026-12-07', category: 'upper' as const, muscles: ['chest'] },
    ];
    const p = buildDayProgram(input({ validatedFullDays: DAY.isolation, history }));
    expect(p.dayType).toBe('isolation');
    expect(ids(p)).toHaveLength(4);
    expect(ids(p)).not.toContain('curl');
    expect(ids(p)).not.toContain('hammer');
    // Only single-joint exercises.
    expect(ids(p).some((id) => ['bench', 'press', 'row', 'squat'].includes(id))).toBe(false);
    expect(p.focus).not.toContain('biceps');
    expect(p.items.every((i) => i.block !== 'finisher')).toBe(true);
  });

  it('plans cardio twice a week, or the weekly circuit instead of the second one', () => {
    const cardio = buildDayProgram(input({ validatedFullDays: DAY.cardio2 }));
    expect(cardio.items[0]).toMatchObject({ type: 'cardio', exerciseId: 'bike' });
    const p = buildDayProgram(input({ validatedFullDays: DAY.cardio2, circuitDay: true }));
    expect(p.dayType).toBe('circuit');
    const c = p.items[0]!;
    if (c.type !== 'circuit') throw new Error('expected a circuit');
    expect(c.exerciseIds).toHaveLength(4);
    expect(c.exerciseIds).not.toContain('bike');
    expect(c).toMatchObject({ workSec: 40, restSec: 20 });
    expect(itemSec(c)).toBe(c.rounds * 4 * 60 + (c.rounds - 1) * 60);
  });

  it('falls back to a circuit on a cardio day without any cardio exercise', () => {
    const noCardio = buildDayProgram(
      input({ validatedFullDays: DAY.cardio, exercises: [pushup, lunge, curl] }),
    );
    expect(noCardio.dayType).toBe('cardio');
    expect(noCardio.items[0]?.type).toBe('circuit');
  });

  it('returns an empty program when nothing fits', () => {
    expect(buildDayProgram(input({ exercises: [] })).items).toEqual([]);
  });
});

describe('buildMinimumProgram', () => {
  it('plans one set of a simple unloaded exercise of the day', () => {
    const p = buildMinimumProgram(input());
    const item = p?.items[0];
    if (item?.type !== 'exercise') throw new Error('expected an exercise');
    expect(item.exerciseId).toBe('pushup');
    expect(item.prescription.sets).toBe(1);
    expect(p?.estimatedSec).toBeLessThanOrEqual(90);
  });

  it('returns null without any simple exercise', () => {
    expect(buildMinimumProgram(input({ exercises: [bench, bike] }))).toBeNull();
  });
});
