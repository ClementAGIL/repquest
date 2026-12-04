/**
 * Local notifications (F7 / R8): channels, action buttons, the rolling reminder plan and the
 * rest-end fallback (taps are handled in notification-responses.ts). Every reminder is a one-shot
 * dated notification; the whole plan is rebuilt on each open, return to the foreground, workout end
 * and schedule change.
 */
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import { db } from '@/db/client';
import { buildReminderInput } from '@/db/reminder-input';
import { setValue } from '@/db/key-value';
import { toIsoDate } from '@/domain/dates';
import { ACTIONS } from '@/domain/notification-actions';
import { planReminders, type PlannedNotification } from '@/domain/reminder-plan';
import type { IsoDate } from '@/domain/types';

export const REMINDER_CHANNEL = 'reminders';
export const WORKOUT_CHANNEL = 'workout';
const REST_END_ID = 'rest_end';
export const LATER_PREFIX = 'later:';

/** What every notification of ours carries in `data`. */
export interface NotificationData {
  kind: PlannedNotification['kind'] | 'rest_end' | 'test';
  url: string;
  forDate?: IsoDate;
}

const MS = Notifications.SchedulableTriggerInputTypes.DATE;

Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    // The workout screen beeps by itself while it is open.
    const quiet =
      (n.request.content.data as Partial<NotificationData>).kind === 'rest_end' &&
      AppState.currentState === 'active';
    return {
      shouldShowBanner: !quiet,
      shouldShowList: !quiet,
      shouldPlaySound: !quiet,
      shouldSetBadge: false,
    };
  },
});

export async function setupNotifications(): Promise<void> {
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, {
    name: 'Reminders',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 150, 250],
  });
  await Notifications.setNotificationChannelAsync(WORKOUT_CHANNEL, {
    name: 'Workout timer',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 400],
  });
  const background = { opensAppToForeground: false };
  await Notifications.setNotificationCategoryAsync('reminder', [
    {
      identifier: ACTIONS.justOneSet,
      buttonTitle: 'Just 1 set',
      options: { opensAppToForeground: true },
    },
    { identifier: ACTIONS.later, buttonTitle: 'Later (+30 min)', options: background },
  ]);
  await Notifications.setNotificationCategoryAsync('commitment', [
    { identifier: ACTIONS.commitEarlier, buttonTitle: '1 h earlier', options: background },
    { identifier: ACTIONS.commitUsual, buttonTitle: 'Usual time', options: background },
    { identifier: ACTIONS.commitLater, buttonTitle: '1 h later', options: background },
  ]);
}

function content(n: PlannedNotification): Notifications.NotificationContentInput {
  const data: NotificationData = {
    kind: n.kind,
    url: n.url,
    ...(n.forDate ? { forDate: n.forDate } : {}),
  };
  return {
    title: n.title,
    body: n.body,
    data: { ...data },
    ...(n.categoryId ? { categoryIdentifier: n.categoryId } : {}),
  };
}

export const at = (date: number, channelId = REMINDER_CHANNEL) =>
  ({ type: MS, date, channelId }) as const;

async function rebuildPlan(): Promise<void> {
  const now = Date.now();
  const plan = planReminders(buildReminderInput(db, now, toIsoDate(now)));
  const ours = (id: string) => id !== REST_END_ID && !id.startsWith(LATER_PREFIX);
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of scheduled) {
    if (ours(n.identifier)) await Notifications.cancelScheduledNotificationAsync(n.identifier);
  }
  for (const n of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: n.id,
      content: content(n),
      trigger: at(n.at),
    });
  }
  const next = plan.find((n) => n.kind === 'reminder')?.at ?? null;
  setValue(db, 'reminders_plan', { builtAt: now, count: plan.length, nextReminderAt: next });
}

let running: Promise<void> | null = null;
let again = false;

/** Rebuilds the reminder plan; calls made while it runs are merged into one more run. */
export function rescheduleReminders(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      try {
        await rebuildPlan();
      } catch (error) {
        console.warn('Reminder scheduling failed', error);
      }
    } while (again);
    running = null;
  })();
  return running;
}

/** Fallback when the app is in the background at the end of a rest. */
export async function scheduleRestEnd(endsAt: number, body: string): Promise<void> {
  const data: NotificationData = { kind: 'rest_end', url: 'repquest://workout' };
  await Notifications.scheduleNotificationAsync({
    identifier: REST_END_ID,
    content: { title: 'Rest is over', body, data: { ...data } },
    trigger: at(endsAt, WORKOUT_CHANNEL),
  });
}

export const cancelRestEnd = () => Notifications.cancelScheduledNotificationAsync(REST_END_ID);

/** Developer menu: today's first planned notification of a kind, delivered in 5 s. */
export async function sendSampleNotification(kind: 'reminder' | 'commitment'): Promise<void> {
  const now = Date.now();
  const plan = planReminders(buildReminderInput(db, now - 86_400_000, toIsoDate(now)));
  const sample = plan.find((n) => n.kind === kind);
  if (!sample) return;
  await Notifications.scheduleNotificationAsync({
    identifier: `sample_${kind}`,
    content: content(sample),
    trigger: at(now + 5000),
  });
}

export async function sendTestNotification(): Promise<void> {
  const data: NotificationData = { kind: 'test', url: 'repquest://' };
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'RepQuest',
      body: 'Test notification: reminders will look like this.',
      data: { ...data },
    },
    trigger: at(Date.now() + 5000),
  });
}
