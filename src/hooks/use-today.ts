import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { db } from '@/db/client';
import { emptyKgLookup, platesQuery } from '@/db/equipment-repository';
import { exerciseViews, getDayProgram, nextRotationIndex } from '@/db/program-repository';
import { getSettings } from '@/db/settings-repository';
import { todayStats } from '@/db/stats-repository';
import { toIsoDate } from '@/domain/dates';
import { upcomingDays } from '@/domain/rotation';

function loadToday() {
  const date = toIsoDate(new Date());
  const program = getDayProgram(db, date);
  const settings = getSettings(db);
  return {
    date,
    program,
    upcoming: upcomingDays(date, program.dayType, nextRotationIndex(db, date), settings.circuitDay),
    stats: todayStats(db, date),
    defs: exerciseViews(db),
    inventory: platesQuery(db).all(),
    emptyKgOf: emptyKgLookup(db),
    minDailyMinutes: settings.minDailyMinutes,
  };
}

export type TodayData = ReturnType<typeof loadToday>;

/** Today's program and figures, reloaded each time the tab gets the focus (date included). */
export function useToday(): TodayData {
  const [data, setData] = useState(loadToday);
  useFocusEffect(useCallback(() => setData(loadToday()), []));
  return data;
}
