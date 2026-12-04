import { ACTIONS, commitmentDay, committedTime, laterAt, loadGains } from './notification-actions';

describe('notification actions', () => {
  it('turns a commitment button into tomorrow’s time', () => {
    expect(committedTime(ACTIONS.commitUsual, '18:30')).toBe('18:30');
    expect(committedTime(ACTIONS.commitEarlier, '18:30')).toBe('17:30');
    expect(committedTime(ACTIONS.commitLater, '23:30')).toBe('23:59');
    expect(committedTime(ACTIONS.commitEarlier, '00:30')).toBe('00:00');
    expect(committedTime(ACTIONS.later, '18:30')).toBeNull();
  });

  it('applies the commitment to the day it was asked for', () => {
    expect(commitmentDay('2026-12-05', '2026-12-05')).toBe('2026-12-05');
    expect(commitmentDay(null, '2026-12-04')).toBe('2026-12-05');
  });

  it('postpones by 30 minutes', () => {
    expect(laterAt(0)).toBe(30 * 60_000);
  });

  it('lists the biggest load gains first', () => {
    expect(
      loadGains([
        { name: 'Squat', firstKg: 20, workingKg: 30 },
        { name: 'Bench press', firstKg: 20, workingKg: 24 },
        { name: 'Row', firstKg: 20, workingKg: 18 },
        { name: 'Curl', firstKg: null, workingKg: 8 },
      ]),
    ).toEqual(['+10 kg on Squat since day one', '+4 kg on Bench press since day one']);
  });
});
