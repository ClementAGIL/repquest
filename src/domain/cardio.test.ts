import {
  INITIAL_CARDIO_STATE,
  nextCardioMode,
  nextCardioState,
  planCardio,
  type CardioState,
} from './cardio';

const state = (patch: Partial<CardioState>): CardioState => ({ ...INITIAL_CARDIO_STATE, ...patch });

describe('cardio progression', () => {
  it('starts with 10 min of endurance and adds 2 min per successful session', () => {
    expect(planCardio(INITIAL_CARDIO_STATE)).toEqual({ mode: 'endurance', minutes: 10 });
    expect(nextCardioState(INITIAL_CARDIO_STATE, 'endurance', 3).enduranceMinutes).toBe(12);
    expect(nextCardioState(INITIAL_CARDIO_STATE, 'endurance', 4).enduranceMinutes).toBe(10);
  });

  it('keeps endurance within 10–30 min', () => {
    expect(nextCardioState(state({ enduranceMinutes: 30 }), 'endurance', 1).enduranceMinutes).toBe(
      30,
    );
    expect(nextCardioState(INITIAL_CARDIO_STATE, 'endurance', 5).enduranceMinutes).toBe(10);
  });

  it('unlocks intervals once 20 min are held, then alternates', () => {
    expect(nextCardioState(state({ enduranceMinutes: 18 }), 'endurance', 2).intervalsUnlocked).toBe(
      false,
    );
    const unlocked = nextCardioState(state({ enduranceMinutes: 20 }), 'endurance', 2);
    expect(unlocked.intervalsUnlocked).toBe(true);
    expect(nextCardioMode(unlocked)).toBe('intervals');
    expect(planCardio(unlocked)).toEqual({
      mode: 'intervals',
      workSec: 30,
      restSec: 90,
      rounds: 6,
      minutes: 12,
    });
    expect(nextCardioMode(nextCardioState(unlocked, 'intervals', 3))).toBe('endurance');
  });

  it('adds rounds up to 10, then moves to a harder ratio', () => {
    const s = state({ intervalsUnlocked: true, rounds: 9 });
    expect(nextCardioState(s, 'intervals', 2)).toMatchObject({ rounds: 10, ratioIndex: 0 });
    expect(nextCardioState(state({ rounds: 10 }), 'intervals', 2)).toMatchObject({
      rounds: 6,
      ratioIndex: 1,
    });
  });

  it('steps back on "too hard"', () => {
    expect(nextCardioState(state({ rounds: 8 }), 'intervals', 5).rounds).toBe(7);
    expect(nextCardioState(state({ rounds: 6, ratioIndex: 2 }), 'intervals', 5)).toMatchObject({
      rounds: 10,
      ratioIndex: 1,
    });
  });
});
