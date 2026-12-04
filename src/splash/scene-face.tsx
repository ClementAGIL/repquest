import { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Path, Rect } from 'react-native-svg';

import { AnimatedCircle, AnimatedEllipse, AnimatedG, AnimatedPath } from './animated-svg';
import { C, type Frame } from './splash-frame';
import { useVisibility } from './use-visibility';

type Props = { frame: SharedValue<Frame> };
const stroke = {
  fill: 'none',
  stroke: C.DK,
  strokeWidth: 7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Cheeks, eyes and mouths of the sun (static shapes, animated visibility and sizes). */
export function SceneFace({ frame }: Props) {
  const blush = useAnimatedProps(() => ({ opacity: frame.value.blush }));
  const blush2 = useAnimatedProps(() => ({ opacity: frame.value.blush }));
  const sleepL = useVisibility(frame, (f) => {
    'worklet';
    return f.eyes.L.mode === 'sleep';
  });
  const sleepR = useVisibility(frame, (f) => {
    'worklet';
    return f.eyes.R.mode === 'sleep';
  });
  const effortL = useVisibility(frame, (f) => {
    'worklet';
    return f.eyes.L.mode === 'effort';
  });
  const effortR = useVisibility(frame, (f) => {
    'worklet';
    return f.eyes.R.mode === 'effort';
  });
  const happyL = useVisibility(frame, (f) => {
    'worklet';
    return f.eyes.L.mode === 'happy';
  });
  const happyR = useVisibility(frame, (f) => {
    'worklet';
    return f.eyes.R.mode === 'happy';
  });
  const mouth = useAnimatedProps(() => ({
    d: frame.value.mouth.d,
    opacity: frame.value.mouth.mode === 'smile' ? 1 : 0,
  }));
  const eyeL = useAnimatedProps(() => ({
    ry: frame.value.eyes.L.ry,
    opacity: frame.value.eyes.L.mode === 'open' ? 1 : 0,
  }));
  const eyeR = useAnimatedProps(() => ({
    ry: frame.value.eyes.R.ry,
    opacity: frame.value.eyes.R.mode === 'open' ? 1 : 0,
  }));
  const yawn = useAnimatedProps(() => ({
    ry: frame.value.mouth.yawnRy,
    opacity: frame.value.mouth.mode === 'yawn' ? 1 : 0,
  }));
  const grim = useVisibility(frame, (f) => {
    'worklet';
    return f.mouth.mode === 'grim';
  });
  const phew = useVisibility(frame, (f) => {
    'worklet';
    return f.mouth.mode === 'phew';
  });

  return (
    <>
      <AnimatedCircle cx={-80} cy={-44} r={15} fill={C.LT} animatedProps={blush} />
      <AnimatedCircle cx={80} cy={-44} r={15} fill={C.LT} animatedProps={blush2} />
      <AnimatedPath d="M-62 -78q14 11 28 0" {...stroke} animatedProps={sleepL} />
      <AnimatedPath d="M34 -78q14 11 28 0" {...stroke} animatedProps={sleepR} />
      <AnimatedPath d="M-60 -90L-40 -78L-60 -66" {...stroke} animatedProps={effortL} />
      <AnimatedPath d="M60 -90L40 -78L60 -66" {...stroke} animatedProps={effortR} />
      <AnimatedPath d="M-62 -74q14 -14 28 0" {...stroke} animatedProps={happyL} />
      <AnimatedPath d="M34 -74q14 -14 28 0" {...stroke} animatedProps={happyR} />
      <AnimatedPath d="M-22 -38q22 16 44 0" {...stroke} animatedProps={mouth} />
      <AnimatedEllipse cx={-48} cy={-78} rx={13} ry={17} fill={C.DK} animatedProps={eyeL} />
      <AnimatedEllipse cx={48} cy={-78} rx={13} ry={17} fill={C.DK} animatedProps={eyeR} />
      <AnimatedEllipse cx={0} cy={-34} rx={13} ry={0} fill={C.DK} animatedProps={yawn} />
      <AnimatedG animatedProps={grim}>
        <Rect x={-28} y={-48} width={56} height={20} rx={8} fill={C.DK} />
        <Path d="M-20 -38h40" stroke={C.ST} strokeWidth={4} strokeLinecap="round" />
      </AnimatedG>
      <AnimatedEllipse cx={0} cy={-36} rx={9} ry={10} fill={C.DK} animatedProps={phew} />
    </>
  );
}
