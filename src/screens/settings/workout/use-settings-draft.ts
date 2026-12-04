import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { db } from '@/db/client';
import { rebuildDayProgram } from '@/db/program-repository';
import { getSettings, saveSettings } from '@/db/settings-repository';
import { todayStats } from '@/db/stats-repository';
import { toIsoDate } from '@/domain/dates';
import type { AppSettings } from '@/domain/settings';
import { rescheduleReminders } from '@/services/notifications';

/**
 * Settings written through on every change. Leaving the page rebuilds today's program when the
 * session settings changed (only if nothing was done today) and the reminder plan.
 */
export function useSettingsDraft() {
  const [settings, setSettings] = useState(() => getSettings(db));
  const sessionChanged = useRef(false);

  const update = (patch: Partial<AppSettings>) => {
    if ('workout' in patch || 'finisherEnabled' in patch || 'defaultEndMode' in patch) {
      sessionChanged.current = true;
    }
    setSettings(saveSettings(db, patch));
  };
  const updateWorkout = (patch: Partial<AppSettings['workout']>) =>
    update({ workout: { ...settings.workout, ...patch } });

  useFocusEffect(
    useCallback(
      () => () => {
        const today = toIsoDate(Date.now());
        if (sessionChanged.current && todayStats(db, today).todaySeconds === 0) {
          rebuildDayProgram(db, today);
        }
        sessionChanged.current = false;
        void rescheduleReminders();
      },
      [],
    ),
  );
  return { settings, update, updateWorkout };
}
