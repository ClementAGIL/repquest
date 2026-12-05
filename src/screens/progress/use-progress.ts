import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { db } from '@/db/client';
import { progressOverview, trainedExercises } from '@/db/progress-repository';
import { sessionList } from '@/db/session-history-repository';
import { toIsoDate } from '@/domain/dates';

import { RECENT_SESSIONS } from './recent-sessions';

function load() {
  const today = toIsoDate(Date.now());
  return {
    today,
    overview: progressOverview(db, today),
    // One more than shown, to know whether "All sessions" is needed.
    sessions: sessionList(db, RECENT_SESSIONS + 1),
    exercises: trainedExercises(db),
  };
}

/** Progress figures, reloaded each time the tab gets the focus. */
export function useProgress() {
  const [data, setData] = useState(load);
  useFocusEffect(useCallback(() => setData(load()), []));
  return data;
}
