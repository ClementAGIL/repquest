/** F6: milestone badges, derived from the history (nothing to store). */
export interface BadgeInput {
  totalSessions: number;
  bestStreak: number;
  level: number;
  /** Biggest working-load gain of any exercise since its first session (kg). */
  maxGainKg: number;
  /** At least one interval cardio session done. */
  intervalsDone: boolean;
  totalMinutes: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

const DEFINITIONS: readonly (Omit<Badge, 'unlocked'> & { test: (b: BadgeInput) => boolean })[] = [
  {
    id: 'first',
    title: 'First step',
    description: 'Finish your first session.',
    test: (b) => b.totalSessions >= 1,
  },
  {
    id: 'streak7',
    title: 'One week',
    description: 'A 7-day streak.',
    test: (b) => b.bestStreak >= 7,
  },
  {
    id: 'streak30',
    title: 'One month',
    description: 'A 30-day streak.',
    test: (b) => b.bestStreak >= 30,
  },
  {
    id: 'streak100',
    title: 'Hundred days',
    description: 'A 100-day streak.',
    test: (b) => b.bestStreak >= 100,
  },
  {
    id: 'sessions50',
    title: 'Regular',
    description: '50 sessions.',
    test: (b) => b.totalSessions >= 50,
  },
  {
    id: 'hours10',
    title: 'Ten hours',
    description: '10 hours of training.',
    test: (b) => b.totalMinutes >= 600,
  },
  {
    id: 'plus10',
    title: '+10 kg',
    description: 'Add 10 kg to an exercise.',
    test: (b) => b.maxGainKg >= 10,
  },
  {
    id: 'intervals',
    title: 'Intervals',
    description: 'Your first interval session.',
    test: (b) => b.intervalsDone,
  },
  { id: 'level5', title: 'Level 5', description: 'Reach level 5.', test: (b) => b.level >= 5 },
  { id: 'level10', title: 'Level 10', description: 'Reach level 10.', test: (b) => b.level >= 10 },
];

/** Every badge, unlocked ones first (in definition order). */
export function badges(input: BadgeInput): Badge[] {
  const all = DEFINITIONS.map(({ test, ...b }) => ({ ...b, unlocked: test(input) }));
  return [...all.filter((b) => b.unlocked), ...all.filter((b) => !b.unlocked)];
}
