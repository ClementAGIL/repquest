import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { db } from '@/db/client';
import { progressOverview, trainedExercises } from '@/db/progress-repository';
import { toIsoDate } from '@/domain/dates';

function load() {
  const today = toIsoDate(Date.now());
  return { today, overview: progressOverview(db, today), exercises: trainedExercises(db) };
}

/** Progress figures, reloaded each time the tab gets the focus. */
export function useProgress() {
  const [data, setData] = useState(load);
  useFocusEffect(useCallback(() => setData(load()), []));
  return data;
}
