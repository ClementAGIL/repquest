import { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Rect } from 'react-native-svg';

import { AnimatedEllipse, AnimatedG, AnimatedPath } from './animated-svg';
import { C, Y, type Frame } from './splash-frame';
import { translate } from './splash-geometry';

type Props = { frame: SharedValue<Frame> };
type PlateId = keyof Frame['plates'];

const PLATES: {
  id: PlateId;
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  fill: string;
}[] = [
  { id: 'pR1', x: 190, y: -37.5, w: 40, h: 200, rx: 12, fill: C.ST },
  { id: 'pL1', x: -230, y: -37.5, w: 40, h: 200, rx: 12, fill: C.ST },
  { id: 'pR2', x: 236, y: -2.5, w: 30, h: 130, rx: 10, fill: C.GR },
  { id: 'pL2', x: -266, y: -2.5, w: 30, h: 130, rx: 10, fill: C.GR },
];

export function SceneShadow({ frame }: Props) {
  const props = useAnimatedProps(() => ({
    opacity: frame.value.shadow.opacity,
    rx: frame.value.shadow.rx,
  }));
  return (
    <AnimatedEllipse cx={0} cy={180.5} rx={230} ry={14} fill={C.SHADOW} animatedProps={props} />
  );
}

/** Barbell (bending path) and its four plates, which follow the bar's flex. */
export function SceneBar({ frame }: Props) {
  const group = useAnimatedProps(() => ({
    matrix: translate(frame.value.bar.x, frame.value.bar.y),
  }));
  const bar = useAnimatedProps(() => {
    const sag = frame.value.bar.sag;
    return { d: `M-280 ${Y + sag}Q0 ${Y - sag} 280 ${Y + sag}` };
  });
  return (
    <AnimatedG animatedProps={group}>
      <AnimatedPath
        d={`M-280 ${Y}Q0 ${Y} 280 ${Y}`}
        fill="none"
        stroke={C.ST}
        strokeWidth={18}
        strokeLinecap="round"
        animatedProps={bar}
      />
      {PLATES.map((p) => (
        <Plate key={p.id} plate={p} frame={frame} />
      ))}
    </AnimatedG>
  );
}

function Plate({ plate, frame }: { plate: (typeof PLATES)[number]; frame: SharedValue<Frame> }) {
  const props = useAnimatedProps(() => {
    const p = frame.value.plates[plate.id];
    return { matrix: translate(p.x, frame.value.bar.sag), opacity: p.visible ? 1 : 0 };
  });
  return (
    <AnimatedG opacity={0} animatedProps={props}>
      <Rect
        x={plate.x}
        y={plate.y}
        width={plate.w}
        height={plate.h}
        rx={plate.rx}
        fill={plate.fill}
      />
    </AnimatedG>
  );
}
