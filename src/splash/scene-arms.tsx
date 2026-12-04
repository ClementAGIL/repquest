import { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { G } from 'react-native-svg';

import { AnimatedCircle, AnimatedLine, AnimatedPath } from './animated-svg';
import { C, Y, type Frame } from './splash-frame';
import { DASH, dashOffset, quadPathLength, translateScale } from './splash-geometry';

type Props = { frame: SharedValue<Frame> };
type Side = 'armL' | 'armR';

/** The three rays, drawn first (behind the sun). */
export function SceneRays({ frame }: Props) {
  return (
    <>
      {[-45, 0, 45].map((angle, i) => (
        <G key={angle} rotation={angle} originX={0} originY={Y}>
          <Ray index={i} frame={frame} />
        </G>
      ))}
    </>
  );
}

function Ray({ index, frame }: { index: number; frame: SharedValue<Frame> }) {
  const props = useAnimatedProps(() => {
    const r = frame.value.rays[index]!;
    return { y1: r.y1, y2: r.y2, opacity: r.visible ? 1 : 0 };
  });
  return (
    <AnimatedLine
      x1={0}
      y1={-117.5}
      x2={0}
      y2={-162.5}
      stroke={C.OR}
      strokeWidth={26}
      strokeLinecap="round"
      opacity={0}
      animatedProps={props}
    />
  );
}

export function SceneArms({ frame }: Props) {
  return (
    <>
      <Arm side="armL" frame={frame} />
      <Arm side="armR" frame={frame} />
      <Hand side="armL" frame={frame} />
      <Hand side="armR" frame={frame} />
      <Spark frame={frame} />
    </>
  );
}

function Arm({ side, frame }: { side: Side; frame: SharedValue<Frame> }) {
  const props = useAnimatedProps(() => {
    const arm = frame.value[side];
    return {
      d: arm.d,
      strokeDashoffset: dashOffset(quadPathLength(arm.d), arm.progress),
      opacity: arm.progress <= 0.01 ? 0 : 1,
    };
  });
  return (
    <AnimatedPath
      d="M0 0"
      fill="none"
      stroke={C.AR}
      strokeWidth={22}
      strokeLinecap="round"
      strokeDasharray={[DASH, DASH]}
      strokeDashoffset={DASH}
      opacity={0}
      animatedProps={props}
    />
  );
}

function Hand({ side, frame }: { side: Side; frame: SharedValue<Frame> }) {
  const props = useAnimatedProps(() => {
    const hand = frame.value[side].hand;
    return { cx: hand.x, cy: hand.y, opacity: hand.visible ? 1 : 0 };
  });
  return <AnimatedCircle r={17} fill={C.AR} opacity={0} animatedProps={props} />;
}

function Spark({ frame }: Props) {
  const props = useAnimatedProps(() => {
    const s = frame.value.spark;
    return { matrix: translateScale(s.x, s.y, s.scale), opacity: s.visible ? 1 : 0 };
  });
  return (
    <AnimatedPath
      d="M0 -22L6 -6L22 0L6 6L0 22L-6 6L-22 0L-6 -6Z"
      fill={C.LT}
      opacity={0}
      animatedProps={props}
    />
  );
}
