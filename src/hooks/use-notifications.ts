import { router, type Href } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { registerNotificationTask } from '@/services/notification-task';
import { handleResponse } from '@/services/notification-responses';
import { rescheduleReminders, setupNotifications } from '@/services/notifications';

/** "repquest://workout?quick=1" → "/workout?quick=1". */
const toRoute = (url: string) => (url.replace(/^repquest:\/\//, '/') || '/') as Href;

async function open(response: Notifications.NotificationResponse | null | undefined) {
  if (!response) return;
  const url = await handleResponse(response);
  await Notifications.clearLastNotificationResponseAsync();
  if (url && toRoute(url) !== '/') router.push(toRoute(url));
}

/**
 * Once the app is ready (onboarded): channels and buttons, the reminder plan rebuilt now and on
 * every return to the foreground, and taps on notifications routed to their screen.
 */
export function useNotifications(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    void (async () => {
      await setupNotifications();
      await registerNotificationTask().catch(() => undefined);
      await rescheduleReminders();
      await open(await Notifications.getLastNotificationResponseAsync());
    })();
    const tapped = Notifications.addNotificationResponseReceivedListener((r) => void open(r));
    const state = AppState.addEventListener('change', (s) => {
      if (s === 'active') void rescheduleReminders();
    });
    return () => {
      tapped.remove();
      state.remove();
    };
  }, [enabled]);
}
