import { addDays } from './dates';
import {
  atLocal,
  BASE_WINDOW_DAYS,
  isValidTime,
  planReminders,
  type DaySchedule,
  type ReminderInput,
} from './reminder-plan';
import type { Weekday } from './types';

const TODAY = '2026-12-04'; // a Friday
const office: DaySchedule = { times: ['08:00', '12:30', '18:30', '21:00'], sessionTime: '18:30' };
const weekend: DaySchedule = { times: ['10:00', '17:00'], sessionTime: null };
const week = Object.fromEntries(
  [0, 1, 2, 3, 4, 5, 6].map((d) => [d, d === 0 || d === 6 ? weekend : office]),
) as Record<Weekday, DaySchedule>;

const input = (patch: Partial<ReminderInput> = {}): ReminderInput => ({
  now: atLocal(TODAY, '07:00'),
  today: TODAY,
  week,
  overrides: new Map(),
  todayValidated: false,
  lastActiveDay: addDays(TODAY, -1),
  message: { streak: 6, totalSessions: 20, gains: ['+4 kg on bench press since day one'] },
  prep: '8 kg dumbbells = 2 + 1 kg per side',
  nudgeEnabled: true,
  commitmentTime: '21:00',
  ...patch,
});

const onDay = (plan: ReturnType<typeof planReminders>, day: string, kind?: string) =>
  plan.filter((n) => n.id.includes(day) && (!kind || n.kind === kind));

describe('planReminders', () => {
  it("uses each weekday's own times", () => {
    const plan = planReminders(input());
    expect(onDay(plan, TODAY, 'reminder')).toHaveLength(4);
    expect(onDay(plan, '2026-12-05', 'reminder').map((n) => n.id)).toEqual([
      'reminder:2026-12-05T10:00',
      'reminder:2026-12-05T17:00',
    ]);
  });

  it('plans nothing for training today once the day is validated', () => {
    const plan = planReminders(input({ todayValidated: true, now: atLocal(TODAY, '13:00') }));
    expect(onDay(plan, TODAY).map((n) => n.kind)).toEqual(['commitment']);
    expect(onDay(plan, addDays(TODAY, 7), 'reminder')).toHaveLength(4);
  });

  it('applies a one-day override only to that day', () => {
    const overrides = new Map([[TODAY, { times: ['09:00'] }]]);
    const plan = planReminders(input({ overrides }));
    expect(onDay(plan, TODAY, 'reminder').map((n) => n.id)).toEqual(['reminder:2026-12-04T09:00']);
    expect(onDay(plan, addDays(TODAY, 7), 'reminder')).toHaveLength(4);
  });

  it('adds the committed time and prepares the gear 10 min before it', () => {
    const overrides = new Map([['2026-12-07', { committedTime: '19:15' }]]);
    const plan = planReminders(input({ overrides }));
    expect(onDay(plan, '2026-12-07', 'reminder').map((n) => n.id)).toContain(
      'reminder:2026-12-07T19:15',
    );
    const prep = onDay(plan, '2026-12-07', 'prep')[0];
    expect(prep?.at).toBe(atLocal('2026-12-07', '19:05'));
    expect(prep?.body).toContain('2 + 1 kg per side');
  });

  it('follows up 15 min after each upcoming reminder', () => {
    const plan = planReminders(input());
    const follow = onDay(plan, TODAY, 'follow_up');
    expect(follow[0]?.at).toBe(atLocal(TODAY, '08:15'));
    expect(planReminders(input({ nudgeEnabled: false })).some((n) => n.kind === 'follow_up')).toBe(
      false,
    );
  });

  it('drops the follow-up of a reminder that already fired (the app is open)', () => {
    const plan = planReminders(input({ now: atLocal(TODAY, '08:05') }));
    expect(plan.some((n) => n.id === `follow_up:${TODAY}T08:00`)).toBe(false);
  });

  it('asks for tomorrow’s time in the evening, after the 21:00 reminder if any', () => {
    const plan = planReminders(input());
    expect(onDay(plan, TODAY, 'commitment')[0]?.at).toBe(atLocal(TODAY, '21:30'));
    expect(onDay(plan, '2026-12-05', 'commitment')[0]?.at).toBe(atLocal('2026-12-05', '21:00'));
  });

  it('gets more insistent on a critical day and after a break', () => {
    const critical = planReminders(input({ lastActiveDay: addDays(TODAY, -2) }));
    expect(onDay(critical, TODAY, 'reminder')[0]?.title).toBe('Save your 6-day streak');
    const later = onDay(critical, addDays(TODAY, 3), 'reminder')[0];
    expect(later?.title).toBe('Fresh start');
  });

  it('keeps generic reminders for 6 weeks and stays under the alarm limit', () => {
    const plan = planReminders(input());
    const lastDay = addDays(TODAY, BASE_WINDOW_DAYS - 1);
    expect(onDay(plan, lastDay, 'reminder')[0]?.body).toBe(
      'Time for your 5 minutes. Tap to start.',
    );
    expect(onDay(plan, addDays(TODAY, 21), 'reminder').length).toBeGreaterThan(0);
    expect(plan.length).toBeLessThan(400);
    expect(new Set(plan.map((n) => n.id)).size).toBe(plan.length);
  });

  it('schedules the Sunday-evening weekly review', () => {
    const review = planReminders(input()).filter((n) => n.kind === 'weekly_review');
    expect(review.map((n) => n.at)).toEqual([atLocal('2026-12-06', '20:00')]);
  });

  it('is sorted and never in the past', () => {
    const now = atLocal(TODAY, '12:31');
    const plan = planReminders(input({ now }));
    expect(plan.every((n) => n.at > now)).toBe(true);
    expect(plan.map((n) => n.at)).toEqual([...plan.map((n) => n.at)].sort((a, b) => a - b));
  });
});

describe('time helpers', () => {
  it('validates HH:mm and converts to a local timestamp', () => {
    expect(isValidTime('08:00')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidTime('8:00')).toBe(false);
    expect(new Date(atLocal('2026-03-29', '08:30')).getHours()).toBe(8); // DST day
  });
});
