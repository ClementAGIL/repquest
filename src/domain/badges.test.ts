import { badges, type BadgeInput } from './badges';

const none: BadgeInput = {
  totalSessions: 0,
  bestStreak: 0,
  level: 1,
  maxGainKg: 0,
  intervalsDone: false,
  totalMinutes: 0,
};

describe('badges', () => {
  it('unlocks milestones and lists them first', () => {
    expect(badges(none).every((b) => !b.unlocked)).toBe(true);
    const got = badges({ ...none, totalSessions: 3, bestStreak: 8, maxGainKg: 10 });
    expect(got.filter((b) => b.unlocked).map((b) => b.id)).toEqual(['first', 'streak7', 'plus10']);
    expect(got[0]?.id).toBe('first');
  });
});
