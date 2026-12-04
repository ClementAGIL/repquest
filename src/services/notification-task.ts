/**
 * Background handler for notification buttons that do not open the app ("Later", the evening
 * commitment). Android runs it even when the app is killed, so it is defined at bundle start
 * (index.ts), before expo-router loads.
 */
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

import { handleResponse } from './notification-responses';

export const NOTIFICATION_TASK = 'repquest-notification-actions';

TaskManager.defineTask<Notifications.NotificationTaskPayload>(
  NOTIFICATION_TASK,
  async ({ data, error }) => {
    if (error || !('actionIdentifier' in data)) return;
    await handleResponse(data);
  },
);

export const registerNotificationTask = () => Notifications.registerTaskAsync(NOTIFICATION_TASK);
