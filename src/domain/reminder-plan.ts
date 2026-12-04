/**
 * R8 / F7: reminder planning (pure). Produces the full list of one-shot notifications to schedule;
 * the notification service cancels everything and schedules this list on every app open, return
 * to the foreground, end of workout and schedule change.
 *
 * Why one-shot dates and not weekly repeating triggers: a weekly trigger cannot skip a single day,
 * so "no more reminders once today is validated" would be impossible. A 42-day rolling window keeps
 * reminders coming for 6 weeks without opening the app (acceptance test: 21 days).
 */
import { addDays, daysBetween, noonOf, weekdayOf } from './dates';
import {
  commitmentMessage,
  followUpMessage,
  prepMessage,
  reminderMessage,
  weeklyReviewMessage,
  type MessageContext,
  type MessageText,
} from './reminder-messages';
import type { IsoDate, TimeOfDay, Weekday } from './types';

export const BASE_WINDOW_DAYS = 42;
/** Personalised texts, follow-ups, prep and commitment: today + 14 days (absence nudge at D+14). */
export const PERSONALISED_DAYS = 15;
export const FOLLOW_UP_MIN = 15;
export const PREP_BEFORE_MIN = 10;
export const COMMITMENT_SHIFT_MIN = 30;
export const WEEKLY_REVIEW = { weekday: 0 as Weekday, time: '20:00' };

export const DEEP_LINK_HOME = 'repquest://';
export const DEEP_LINK_QUICK_SET = 'repquest://workout?quick=1';

export type NotificationKind = 'reminder' | 'follow_up' | 'prep' | 'commitment' | 'weekly_review';

export interface PlannedNotification extends MessageText {
  id: string;
  kind: NotificationKind;
  at: number;
  /** Category with action buttons: 'reminder' (Just 1 set / Later) or 'commitment'. */
  categoryId: 'reminder' | 'commitment' | null;
  url: string;
  /** Commitment only: the day the chosen time applies to. */
  forDate?: IsoDate;
}

export interface DaySchedule {
  times: TimeOfDay[];
  sessionTime: TimeOfDay | null;
}

export interface DayOverrideInput {
  times?: TimeOfDay[] | null;
  committedTime?: TimeOfDay | null;
}

export interface ReminderInput {
  now: number;
  today: IsoDate;
  week: Record<Weekday, DaySchedule>;
  overrides: ReadonlyMap<IsoDate, DayOverrideInput>;
  todayValidated: boolean;
  /** Last day with a session (any), null before the first one. */
  lastActiveDay: IsoDate | null;
  message: MessageContext;
  /** Gear to prepare for the next session, e.g. "8 kg dumbbells = 2 + 1 kg per side". */
  prep: string | null;
  nudgeEnabled: boolean;
  commitmentTime: TimeOfDay;
}

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(time: string): time is TimeOfDay {
  return TIME.test(time);
}

/** Epoch ms of a local day + time. */
export function atLocal(day: IsoDate, time: TimeOfDay): number {
  const m = TIME.exec(time);
  if (!m) throw new Error(`Invalid time: ${time}`);
  const d = noonOf(day);
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return d.getTime();
}

const MIN = 60_000;

export function planReminders(input: ReminderInput): PlannedNotification[] {
  const out: PlannedNotification[] = [];
  for (let offset = 0; offset < BASE_WINDOW_DAYS; offset++) {
    const day = addDays(input.today, offset);
    const personalised = offset < PERSONALISED_DAYS;
    out.push(...planDay(input, day, personalised));
  }
  out.push(...planWeeklyReview(input));
  return out.filter((n) => n.at > input.now).sort((a, b) => a.at - b.at);
}

function planDay(input: ReminderInput, day: IsoDate, personalised: boolean) {
  const out: PlannedNotification[] = [];
  const schedule = input.week[weekdayOf(day)];
  const override = input.overrides.get(day);
  const committed = override?.committedTime ?? null;
  const times = [
    ...new Set([...(override?.times ?? schedule.times), ...(committed ? [committed] : [])]),
  ]
    .filter(isValidTime)
    .sort();
  const skipTraining = day === input.today && input.todayValidated;
  const missedBefore = input.lastActiveDay
    ? Math.max(0, daysBetween(input.lastActiveDay, day) - 1)
    : 0;
  const status = { missedBefore };

  if (!skipTraining) {
    const reminderAts = times.map((t) => atLocal(day, t));
    reminderAts.forEach((at, i) => {
      const id = `reminder:${day}T${times[i]}`;
      out.push(
        note(
          id,
          'reminder',
          at,
          reminderMessage(input.message, status, id, personalised),
          'reminder',
        ),
      );
      const nextAt = reminderAts[i + 1] ?? Infinity;
      const followAt = at + FOLLOW_UP_MIN * MIN;
      // A follow-up only matters if the reminder fires before the app is next opened.
      if (personalised && input.nudgeEnabled && at > input.now && followAt < nextAt) {
        out.push(
          note(
            `follow_up:${day}T${times[i]}`,
            'follow_up',
            followAt,
            followUpMessage(status),
            'reminder',
          ),
        );
      }
    });
    const sessionTime = committed ?? schedule.sessionTime;
    if (personalised && sessionTime && isValidTime(sessionTime)) {
      const at = atLocal(day, sessionTime) - PREP_BEFORE_MIN * MIN;
      out.push(note(`prep:${day}`, 'prep', at, prepMessage(input.prep), null, DEEP_LINK_HOME));
    }
  }

  if (personalised && isValidTime(input.commitmentTime)) {
    const clash = !skipTraining && times.includes(input.commitmentTime);
    const at = atLocal(day, input.commitmentTime) + (clash ? COMMITMENT_SHIFT_MIN * MIN : 0);
    const commitment = note(
      `commitment:${day}`,
      'commitment',
      at,
      commitmentMessage(),
      'commitment',
      DEEP_LINK_HOME,
    );
    // The answer applies to the next day, even when given after midnight.
    out.push({ ...commitment, forDate: addDays(day, 1) });
  }
  return out;
}

function planWeeklyReview(input: ReminderInput): PlannedNotification[] {
  for (let offset = 0; offset < 7; offset++) {
    const day = addDays(input.today, offset);
    if (weekdayOf(day) !== WEEKLY_REVIEW.weekday) continue;
    const at = atLocal(day, WEEKLY_REVIEW.time);
    const target = at > input.now ? day : addDays(day, 7);
    return [
      note(
        `weekly_review:${target}`,
        'weekly_review',
        atLocal(target, WEEKLY_REVIEW.time),
        weeklyReviewMessage(),
        null,
        DEEP_LINK_HOME,
      ),
    ];
  }
  return [];
}

function note(
  id: string,
  kind: NotificationKind,
  at: number,
  text: MessageText,
  categoryId: PlannedNotification['categoryId'],
  url = DEEP_LINK_HOME,
): PlannedNotification {
  return { id, kind, at, ...text, categoryId, url };
}
