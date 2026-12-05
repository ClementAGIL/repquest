import { cardioLogText, dayDate, setsText, type DoneSet } from './session-labels';

const set = (index: number, patch: Partial<DoneSet>): DoneSet => ({
  index,
  side: null,
  doneReps: null,
  doneKg: null,
  doneSeconds: null,
  ...patch,
});

describe('setsText', () => {
  it('groups consecutive sets by load', () => {
    expect(
      setsText([
        set(0, { doneReps: 8, doneKg: 12 }),
        set(1, { doneReps: 8, doneKg: 20 }),
        set(2, { doneReps: 7, doneKg: 20 }),
      ]),
    ).toBe('12 kg: 8 reps · 20 kg: 8, 7 reps');
  });

  it('writes bodyweight, timed and per-side sets', () => {
    expect(setsText([set(0, { doneReps: 12 }), set(1, { doneReps: 10 })])).toBe('12, 10 reps');
    expect(setsText([set(0, { doneSeconds: 30 }), set(1, { doneSeconds: 30 })])).toBe('30, 30 s');
    expect(
      setsText([
        set(0, { side: 'L', doneReps: 8 }),
        set(0, { side: 'R', doneReps: 8 }),
        set(1, { side: 'L', doneReps: 8 }),
        set(1, { side: 'R', doneReps: 7 }),
      ]),
    ).toBe('8, 8/7 reps per side');
    expect(setsText([])).toBe('No set done');
  });
});

describe('cardioLogText', () => {
  const base = { workSec: null, restSec: null, rounds: null, distanceKm: null };
  it('describes steady and interval cardio', () => {
    expect(cardioLogText({ ...base, minutes: 20, mode: 'endurance', distanceKm: 4.52 })).toBe(
      '20 min steady · 4.5 km',
    );
    expect(
      cardioLogText({
        ...base,
        minutes: 8,
        mode: 'intervals',
        rounds: 6,
        workSec: 30,
        restSec: 30,
      }),
    ).toBe('6 × 30 s hard / 30 s easy');
  });
});

describe('dayDate', () => {
  it('writes the short weekday and date', () => {
    expect(dayDate('2026-12-05')).toBe('Sat 5 Dec');
  });
});
