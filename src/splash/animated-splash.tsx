import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import type { SplashVariant } from '@/store/app-store';

import { SceneArms, SceneRays } from './scene-arms';
import { SceneBar, SceneShadow } from './scene-bar';
import { SceneSun } from './scene-sun';
import { SceneText } from './scene-text';
import { C, SHORT_END, shortToFull, SKIP_TO, splashFrame, T } from './splash-frame';

type Props = { variant: SplashVariant; onFinish: () => void };

/**
 * The animated splash, drawn over the already mounted app. One clock `t` drives everything
 * through `splashFrame(t)` (see docs/SPLASH-SPEC.md); tap skips to the final pose.
 */
export function AnimatedSplash({ variant, onFinish }: Props) {
  const short = variant === 'short';
  const end = short ? SHORT_END : T.end;
  const skipTo = short ? SKIP_TO.short : SKIP_TO.full;
  const reducedMotion = useReducedMotion();
  const t = useSharedValue(reducedMotion ? skipTo : 0);
  const frame = useDerivedValue(() => splashFrame(short ? shortToFull(t.value) : t.value));

  const playFrom = (from: number) => {
    t.set(from);
    t.set(
      withTiming(end, { duration: end - from, easing: Easing.linear }, (done) => {
        if (done) scheduleOnRN(onFinish);
      }),
    );
  };

  useEffect(() => {
    playFrom(reducedMotion ? skipTo : 0);
    // Plays once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skip = () => {
    if (t.get() < skipTo) playFrom(skipTo);
  };

  const container = useAnimatedStyle(() => {
    const out = frame.value.out;
    return { opacity: 1 - out, transform: [{ scale: 1 + 0.12 * out }] };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.container, container]}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={skip}
        accessibilityRole="button"
        accessibilityLabel="RepQuest. Tap to skip the intro"
      >
        <Svg
          width="100%"
          height="100%"
          viewBox="-300 -633 600 1266"
          preserveAspectRatio="xMidYMid meet"
        >
          <SceneShadow frame={frame} />
          <SceneRays frame={frame} />
          <SceneSun frame={frame} />
          <SceneBar frame={frame} />
          <SceneArms frame={frame} />
          <SceneText frame={frame} />
        </Svg>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: C.DK, zIndex: 10 },
});
