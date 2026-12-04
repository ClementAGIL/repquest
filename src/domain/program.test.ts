import { makeExercise } from './__fixtures__/exercises';
import { INITIAL_CARDIO_STATE } from './cardio';
import { DEFAULT_WORKOUT_SETTINGS } from './prescription';
import { buildDayProgram, buildMinimumProgram, itemSec, type ProgramInput } from './program';

const bench = makeExercise({
  id: 'bench',
  implement: 'barbell',
  compound: true,
  repMin: 6,
  repMax: 10,
});
const row = makeExercise({
  id: 'row',
  implement: 'barbell',
  compound: true,
  repMin: 6,
  repMax: 10,
});
const curl = makeExercise({ id: 'curl', implement: 'dumbbell_pair', repMin: 10, repMax: 15 });
const pushup = makeExercise({ id: 'pushup' });
const squat = makeExercise({
  id: 'squat',
  category: 'lower',
  implement: 'barbell',
  compound: true,
});
const lunge = makeExercise({ id: 'lunge', category: 'lower', perSide: true });
const plank = makeExercise({
  id: 'plank',
  category: 'core',
  kind: 'time',
  repMin: null,
  repMax: null,
  secondsMin: 20,
  secondsMax: 60,
});
const bike = makeExercise({
  id: 'bike',
  category: 'cardio',
  kind: 'time',
  requires: [['exercise_bike']],
});

const input = (patch: Partial<ProgramInput> = {}): ProgramInput => ({
  date: '2026-12-04',
  validatedFullDays: 0,
  exercises: [bench, row, curl, pushup, squat, lunge, plank, bike],
  progress: new Map(),
  lastMainByDayType: {},
  settings: DEFAULT_WORKOUT_SETTINGS,
  cardio: INITIAL_CARDIO_STATE,
  includeFinisher: true,
  ...patch,
});

describe('buildDayProgram', () => {
  it('is deterministic for the same day and validated count', () => {
    expect(buildDayProgram(input())).toEqual(buildDayProgram(input()));
  });

  it('builds an upper day: 2 compound mains, then core, then a cardio finisher', () => {
    const p = buildDayProgram(input());
    expect(p.dayType).toBe('upper');
    expect(p.items.map((i) => i.block)).toEqual([1, 2, 3, 'finisher']);
    const ids = p.items.map((i) => (i.type === 'circuit' ? '' : i.exerciseId));
    expect(ids.slice(0, 2).sort()).toEqual(['bench', 'row']);
    expect(ids.slice(2)).toEqual(['plank', 'bike']);
  });

  it('does not repeat the previous main of the same day type when possible', () => {
    for (const last of ['bench', 'row']) {
      const p = buildDayProgram(input({ lastMainByDayType: { upper: last } }));
      const first = p.items[0]!;
      expect(first.type === 'exercise' && first.exerciseId).not.toBe(last);
    }
  });

  it('builds a lower day from lower-body exercises', () => {
    const p = buildDayProgram(input({ validatedFullDays: 2 }));
    expect(p.dayType).toBe('lower');
    const first = p.items[0]!;
    expect(first.type === 'exercise' && first.exerciseId).toBe('squat');
  });

  it('uses fewer blocks for a shorter planned session and skips the finisher on request', () => {
    const p = buildDayProgram(
      input({
        settings: { ...DEFAULT_WORKOUT_SETTINGS, plannedMinutes: 10 },
        includeFinisher: false,
      }),
    );
    expect(p.items.map((i) => i.block)).toEqual([1, 2]);
  });

  it('builds a circuit of 3–4 stations, 40/20, without cardio machines', () => {
    const p = buildDayProgram(input({ validatedFullDays: 1 }));
    expect(p.dayType).toBe('circuit');
    const c = p.items[0]!;
    if (c.type !== 'circuit') throw new Error('expected a circuit');
    expect(c.exerciseIds.length).toBe(4);
    expect(c.exerciseIds).not.toContain('bike');
    expect(c).toMatchObject({ workSec: 40, restSec: 20, rounds: 3 });
    expect(itemSec(c)).toBe(3 * 4 * 60 + 2 * 60);
  });

  it('plans dedicated cardio, or falls back to a circuit without cardio exercises', () => {
    const p = buildDayProgram(input({ validatedFullDays: 3 }));
    expect(p.items[0]).toMatchObject({ type: 'cardio', exerciseId: 'bike', plan: { minutes: 10 } });
    const noCardio = buildDayProgram(
      input({ validatedFullDays: 3, exercises: [pushup, lunge, curl] }),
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
