import { useAnimatedProps, type SharedValue } from 'react-native-reanimated';

import type { Frame } from './splash-frame';

/** Animated `opacity` that is 1 when `isVisible(frame)` holds, else 0 (no fades, per spec). */
export function useVisibility(frame: SharedValue<Frame>, isVisible: (f: Frame) => boolean) {
  return useAnimatedProps(() => ({ opacity: isVisible(frame.value) ? 1 : 0 }));
}
