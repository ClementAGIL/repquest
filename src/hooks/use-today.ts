import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { db } from '@/db/client';
import { equipmentQuery, platesQuery } from '@/db/equipment-repository';
import { exerciseViews, getDayProgram } from '@/db/program-repository';
import { getSettings } from '@/db/settings-repository';
import { todayStats } from '@/db/stats-repository';
import { toIsoDate } from '@/domain/dates';
import { IMPLEMENT_EQUIPMENT } from '@/domain/equipment';
import type { Implement } from '@/domain/types';

function loadToday() {
  const date = toIsoDate(new Date());
  const equipment = new Map(
    equipmentQuery(db)
      .all()
      .map((r) => [r.id, r]),
  );
  return {
    date,
    program: getDayProgram(db, date),
    stats: todayStats(db, date),
    defs: exerciseViews(db),
    inventory: platesQuery(db).all(),
    emptyKgOf: (i: Implement) => equipment.get(IMPLEMENT_EQUIPMENT[i])?.emptyKg ?? 0,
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
