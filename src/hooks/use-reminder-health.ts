import * as Battery from 'expo-battery';
import Constants from 'expo-constants';
import { ActivityAction, startActivityAsync } from 'expo-intent-launcher';
import * as Notifications from 'expo-notifications';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { db } from '@/db/client';
import { getValue } from '@/db/key-value';

const PACKAGE = Constants.expoConfig?.android?.package ?? 'com.clementagil.repquest';

export type Health = {
  notifications: boolean;
  canAsk: boolean;
  exactAlarms: boolean;
  batteryFree: boolean;
  scheduled: number;
  nextReminderAt: number | null;
};

async function readHealth(): Promise<Health> {
  const [permission, exact, optimised, scheduled] = await Promise.all([
    Notifications.getPermissionsAsync(),
    Notifications.getExactAlarmPermissionsAsync(),
    Battery.isBatteryOptimizationEnabledAsync(),
    Notifications.getAllScheduledNotificationsAsync(),
  ]);
  const plan = getValue<{ nextReminderAt: number | null }>(db, 'reminders_plan');
  return {
    notifications: permission.granted,
    canAsk: permission.canAskAgain,
    exactAlarms: exact.granted,
    batteryFree: !optimised,
    scheduled: scheduled.length,
    nextReminderAt: plan?.nextReminderAt ?? null,
  };
}

/** The checks of the Reminder health page, refreshed on focus and after each fix. */
export function useReminderHealth() {
  const [health, setHealth] = useState<Health | null>(null);
  const refresh = useCallback(() => {
    void readHealth().then(setHealth);
  }, []);
  useFocusEffect(refresh);

  const fixes = {
    notifications: async () => {
      if (health?.canAsk) await Notifications.requestPermissionsAsync();
      else
        await startActivityAsync(ActivityAction.APP_NOTIFICATION_SETTINGS, {
          extra: { 'android.provider.extra.APP_PACKAGE': PACKAGE },
        });
      refresh();
    },
    exactAlarms: async () => {
      await Notifications.requestExactAlarmPermissionsAsync().catch(() => undefined);
      refresh();
    },
    battery: async () => {
      await startActivityAsync(ActivityAction.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, {
        data: `package:${PACKAGE}`,
      });
      refresh();
    },
    appInfo: async () => {
      await startActivityAsync(ActivityAction.APPLICATION_DETAILS_SETTINGS, {
        data: `package:${PACKAGE}`,
      });
      refresh();
    },
  };
  return { health, fixes, refresh };
}
