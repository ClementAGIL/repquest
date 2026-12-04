import type { ComponentType } from 'react';
import Animated from 'react-native-reanimated';
import { Circle, Ellipse, G, Line, Path, Text, type GProps } from 'react-native-svg';

/** `matrix` is the native transform prop of every svg element; GProps does not declare it. */
type GWithMatrix = GProps & { matrix?: readonly number[] };

export const AnimatedG = Animated.createAnimatedComponent(G as ComponentType<GWithMatrix>);
export const AnimatedPath = Animated.createAnimatedComponent(Path);
export const AnimatedCircle = Animated.createAnimatedComponent(Circle);
export const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
export const AnimatedLine = Animated.createAnimatedComponent(Line);
export const AnimatedText = Animated.createAnimatedComponent(Text);
