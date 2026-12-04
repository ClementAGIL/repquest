import type { ExerciseLogData, SetLogData } from './session-log';
import { minimumCompleted, sessionOutcome, type SessionOutcomeInput } from './session-outcome';

const set = (done: boolean): SetLogData => ({
  index: 0,
  side: null,
  plannedReps: 10,
  plannedKg: null,
  plannedSeconds: null,
  doneReps: done ? 10 : null,
  doneKg: null,
  doneSeconds: null,
  repsInReserve: null,
  done,
  doneAt: done ? 1 : null,
});
const log = (...sets: boolean[]): ExerciseLogData => ({
  itemIndex: 0,
  exerciseId: 'x',
  order: 0,
  block: 1,
  feeling: null,
  isCalibration: false,
  sets: sets.map(set),
});

const base: SessionOutcomeInput = {
  mode: 'full',
  date: '2026-12-10',
  effectiveSeconds: 6 * 60,
  minDailyMinutes: 5,
  logs: [log(true)],
  activeDaysBefore: new Set(['2026-12-08', '2026-12-09']),
  fullDayAlreadyEarned: false,
};

describe('minimumCompleted', () => {
  it('needs every set of every exercise, skipped ones included', () => {
    expect(minimumCompleted([log(true, true), log(true)])).toBe(true);
    expect(minimumCompleted([log(true, true), log(false)])).toBe(false);
    expect(minimumCompleted([])).toBe(false);
  });
});

describe('sessionOutcome', () => {
  it('validates after the daily minimum and gives the full-day bonus once', () => {
    const out = sessionOutcome(base);
    expect(out).toMatchObject({ validated: true, firstValidation: true, streak: 3 });
    expect(out.xp).toBe(60 + 50 + 15);
    expect(sessionOutcome({ ...base, fullDayAlreadyEarned: true }).xp).toBe(60);
  });

  it('gives the full-day bonus to a full session after a minimum validated the day', () => {
    const before = new Set([...base.activeDaysBefore, base.date]);
    const out = sessionOutcome({ ...base, activeDaysBefore: before });
    expect(out.firstValidation).toBe(false);
    expect(out.xp).toBe(60 + 50 + 15);
  });

  it('validates a complete minimum version without the bonus', () => {
    const minimum = { ...base, mode: 'minimum' as const, effectiveSeconds: 70 };
    expect(sessionOutcome({ ...minimum, logs: [log(true), log(true)] })).toMatchObject({
      validated: true,
      xp: 10,
    });
    expect(sessionOutcome({ ...minimum, logs: [log(true), log(false)] }).validated).toBe(false);
  });

  it('does not validate a short full or bonus session', () => {
    expect(sessionOutcome({ ...base, effectiveSeconds: 120 }).validated).toBe(false);
    expect(sessionOutcome({ ...base, mode: 'bonus' }).xp).toBe(60);
  });

  it('rewards the first day, a new record and milestones', () => {
    expect(sessionOutcome({ ...base, activeDaysBefore: new Set() }).reward).toBe(true);
    expect(sessionOutcome(base).reward).toBe(true);
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'];
    const longer = new Set([...days, '2026-12-08', '2026-12-09']);
    expect(sessionOutcome({ ...base, activeDaysBefore: longer }).reward).toBe(false);
  });
});
