/**
 * Beeps and vibrations of the guided workout (F3). Beeps duck other audio (music keeps playing,
 * quieter) and play on the media volume even when the phone is on silent or vibrate (a workout
 * timer must be heard); the beep volume setting turns them off.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

import type { Cue } from '@/domain/workout-cues';

export type Feedback = Cue | 'victory' | 'validated';
type Sound = 'tick' | 'go' | 'double' | 'rep' | 'warn' | 'nudge' | 'victory';

const SOURCES: Record<Sound, number> = {
  tick: require('../../assets/sounds/tick.wav'),
  go: require('../../assets/sounds/go.wav'),
  double: require('../../assets/sounds/double.wav'),
  rep: require('../../assets/sounds/rep.wav'),
  warn: require('../../assets/sounds/warn.wav'),
  nudge: require('../../assets/sounds/nudge.wav'),
  victory: require('../../assets/sounds/victory.wav'),
};

const PLAN: Record<Feedback, { sound: Sound; haptic?: 'light' | 'heavy' | 'success' }> = {
  tick: { sound: 'tick' },
  go: { sound: 'go', haptic: 'heavy' },
  double: { sound: 'double', haptic: 'heavy' },
  rep: { sound: 'rep' },
  warn: { sound: 'warn', haptic: 'light' },
  nudge: { sound: 'nudge' },
  victory: { sound: 'victory', haptic: 'success' },
  validated: { sound: 'double', haptic: 'success' },
};

export interface FeedbackOptions {
  vibration: boolean;
  /** 0–1. */
  volume: number;
}

let players: Partial<Record<Sound, AudioPlayer>> = {};

/** Prepares the audio session and preloads the sounds; call when a workout opens. */
export async function prepareFeedback(): Promise<void> {
  await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' });
  for (const sound of Object.keys(SOURCES) as Sound[]) {
    players[sound] ??= createAudioPlayer(SOURCES[sound]);
  }
}

/** Frees the players; call when the workout screen closes. */
export function releaseFeedback(): void {
  for (const player of Object.values(players)) player.remove();
  players = {};
}

export function playFeedback(feedback: Feedback, options: FeedbackOptions): void {
  const { sound, haptic } = PLAN[feedback];
  const player = players[sound];
  if (player && options.volume > 0) {
    player.volume = options.volume;
    player.seekTo(0);
    player.play();
  }
  if (!options.vibration || !haptic) return;
  if (haptic === 'success') {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } else {
    void Haptics.impactAsync(
      haptic === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light,
    );
  }
}
