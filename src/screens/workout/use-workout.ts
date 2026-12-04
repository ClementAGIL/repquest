import { useCallback, useEffect, useReducer, useRef, useState } from 'react';

import { db } from '@/db/client';
import type { SessionSummary, WorkoutMode } from '@/db/session-repository';
import { getSettings } from '@/db/settings-repository';
import { cuesBetween } from '@/domain/workout-cues';
import { workoutReducer, type WorkoutEvent, type WorkoutState } from '@/domain/workout-machine';
import {
  playFeedback,
  prepareFeedback,
  releaseFeedback,
  type Feedback,
} from '@/services/workout-feedback';

import { finishActive, openWorkout, saveActive, type ActiveWorkout } from './active-workout';

const TICK_MS = 250;
/** After a longer gap (screen off, app in background) missed cues are not replayed. */
const MAX_CUE_GAP_MS = 3000;

type Send = (event: WorkoutEvent) => void;

/** Drives the guided workout: state machine, display tick, cues, persistence, final save. */
export function useWorkout(mode: WorkoutMode) {
  const [initial] = useState(() => openWorkout(mode, Date.now()));
  const [state, dispatch] = useReducer(workoutReducer, initial?.state ?? null, (s) => s!);
  const [now, setNow] = useState(Date.now);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [options] = useState(() => {
    const s = getSettings(db);
    return { vibration: s.vibration, volume: s.beepVolume };
  });
  const feedback = useCallback((f: Feedback) => playFeedback(f, options), [options]);
  const last = useRef({ at: 0, state });

  useEffect(() => {
    void prepareFeedback();
    return releaseFeedback;
  }, []);

  // Display tick: re-render, play the cues due since the last tick, expire timers.
  useEffect(() => {
    if (!initial) return;
    last.current = { ...last.current, at: Date.now() };
    const id = setInterval(() => {
      const at = Date.now();
      const prev = last.current;
      if (at - prev.at <= MAX_CUE_GAP_MS) cuesBetween(prev.state, prev.at, at).forEach(feedback);
      last.current = { ...prev, at };
      dispatch({ type: 'TICK', now: at });
      setNow(at);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [initial, feedback]);

  // Every change: keep the latest state for the tick, save it, celebrate milestones.
  useEffect(() => {
    if (!initial || !state) return;
    const before = last.current.state;
    last.current = { at: last.current.at, state };
    const active: ActiveWorkout = { ...initial, state };
    if (state.validated && !before?.validated) feedback('validated');
    if (state.phase === 'summary' && before?.phase !== 'summary') {
      feedback('victory');
      setSummary(finishActive(active, Date.now()));
    } else if (state.phase !== 'summary' && state.phase !== 'done') {
      saveActive(active);
    }
  }, [initial, state, feedback]);

  const send: Send = (event) => {
    if (event.type === 'START_SET') feedback('tick');
    dispatch(event);
  };

  return { active: initial, state: state as WorkoutState | null, now, summary, send };
}
