import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { db } from '@/db/client';
import { emptyKgLookup, platesQuery } from '@/db/equipment-repository';
import { exerciseViews, getDayProgram } from '@/db/program-repository';
import { getSettings } from '@/db/settings-repository';
import { todayStats } from '@/db/stats-repository';
import { toIsoDate } from '@/domain/dates';

function loadToday() {
  const date = toIsoDate(new Date());
  return {
    date,
    program: getDayProgram(db, date),
    stats: todayStats(db, date),
    defs: exerciseViews(db),
    inventory: platesQuery(db).all(),
    emptyKgOf: emptyKgLookup(db),
    minDailyMinutes: getSettings(db).minDailyMinutes,
  };
}

export type TodayData = ReturnType<typeof loadToday>;

/** Today's program and figures, reloaded each time the tab gets the focus (date included). */
export function useToday(): TodayData {
  const [data, setData] = useState(loadToday);
  useFocusEffect(useCallback(() => setData(loadToday()), []));
  return data;
}
