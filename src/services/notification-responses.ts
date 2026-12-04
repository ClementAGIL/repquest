/** What the taps on a notification and on its buttons do (foreground and background task). */
import * as Notifications from 'expo-notifications';

import { db } from '@/db/client';
import { setCommittedTime } from '@/db/day-override-repository';
import { usualSessionTime } from '@/db/reminder-input';
import { toIsoDate } from '@/domain/dates';
import { ACTIONS, commitmentDay, committedTime, laterAt } from '@/domain/notification-actions';
import { DEEP_LINK_QUICK_SET } from '@/domain/reminder-plan';

import { at, LATER_PREFIX, rescheduleReminders, type NotificationData } from './notifications';

/** Handles a tap on a notification or one of its buttons. Returns the route to open, if any. */
export async function handleResponse(
  response: Notifications.NotificationResponse,
): Promise<string | null> {
  const { notification, actionIdentifier } = response;
  const request = notification.request;
  const data = request.content.data as Partial<NotificationData>;
  const today = toIsoDate(Date.now());

  if (actionIdentifier === ACTIONS.later) {
    // A fixed identifier: handling the same tap twice schedules it once.
    await Notifications.scheduleNotificationAsync({
      identifier: `${LATER_PREFIX}${request.identifier}`,
      content: {
        title: request.content.title ?? 'RepQuest',
        body: request.content.body ?? '',
        data: { ...data },
        categoryIdentifier: 'reminder',
      },
      trigger: at(laterAt(Date.now())),
    });
    await Notifications.dismissNotificationAsync(request.identifier);
    return null;
  }
  const day = commitmentDay(data.forDate ?? null, today);
  const time = committedTime(actionIdentifier, usualSessionTime(db, day));
  if (time) {
    setCommittedTime(db, day, time);
    await Notifications.dismissNotificationAsync(request.identifier);
    await rescheduleReminders();
    return null;
  }
  if (actionIdentifier === ACTIONS.justOneSet) return DEEP_LINK_QUICK_SET;
  return typeof data.url === 'string' ? data.url : null;
}
