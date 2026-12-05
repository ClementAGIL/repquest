/**
 * User profile and app settings, with the defaults validated in the spec.
 */
import { DEFAULT_WORKOUT_SETTINGS, type WorkoutSettings } from './prescription';
import { DEFAULT_MIN_DAILY_MINUTES } from './validation';
import type { SetEndMode, TimeOfDay } from './types';

export type Goal = 'weight_loss' | 'strength' | 'fitness';
export type Level = 'beginner' | 'intermediate';
export type PushUpVariant = 'knee' | 'classic';

export interface Profile {
  goal: Goal;
  level: Level;
  /** Body areas to go easy on (free text tags), none by default. */
  sparedAreas: string[];
  pushUps: { variant: PushUpVariant; count: number };
  squats: number;
}

export const DEFAULT_PROFILE: Profile = {
  goal: 'weight_loss',
  level: 'beginner',
  sparedAreas: [],
  pushUps: { variant: 'knee', count: 5 },
  squats: 10,
};

export interface AppSettings {
  workout: WorkoutSettings;
  minDailyMinutes: number;
  finisherEnabled: boolean;
  /** Weekly circuit (stations back to back) instead of the second cardio day. */
  circuitDay: boolean;
  defaultEndMode: SetEndMode;
  nudgeEnabled: boolean;
  vibration: boolean;
  /** Beep volume, 0–1. */
  beepVolume: number;
  /** Time of the evening "what time tomorrow?" question. */
  commitmentTime: TimeOfDay;
}

export const DEFAULT_SETTINGS: AppSettings = {
  workout: DEFAULT_WORKOUT_SETTINGS,
  minDailyMinutes: DEFAULT_MIN_DAILY_MINUTES,
  finisherEnabled: true,
  circuitDay: false,
  defaultEndMode: 'manual',
  nudgeEnabled: true,
  vibration: true,
  beepVolume: 0.8,
  commitmentTime: '21:00',
};

/** Default reminder profiles; each weekday points at one of them. */
export const DEFAULT_REMINDER_PROFILES = [
  {
    id: 'office',
    name: 'Office',
    times: ['08:00', '12:30', '18:30', '21:00'],
    sessionTime: '18:30',
  },
  {
    id: 'remote',
    name: 'Remote',
    times: ['08:00', '12:30', '17:30', '21:00'],
    sessionTime: '17:30',
  },
  { id: 'weekend', name: 'Weekend', times: ['10:00', '17:00', '21:00'], sessionTime: '10:30' },
] as const;

/** Weekday (0 = Sunday) → reminder profile id. */
export const DEFAULT_WEEK: Record<number, string> = {
  0: 'weekend',
  1: 'office',
  2: 'office',
  3: 'office',
  4: 'office',
  5: 'office',
  6: 'weekend',
};
