import { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, ClipPath, Defs, G, Rect } from 'react-native-svg';

import { AnimatedG, AnimatedPath } from './animated-svg';
import { SceneFace } from './scene-face';
import { C, type Frame } from './splash-frame';
import { translate, translateRotateScale } from './splash-geometry';

type Props = { frame: SharedValue<Frame> };

const DROPS = [
  [-72, -118],
  [36, -130],
  [92, -100],
] as const;
const dropPath = (x: number, y: number) =>
  `M${x} ${y - 16}C${x + 9} ${y - 3} ${x + 11} ${y + 4} ${x} ${y + 9}C${x - 11} ${y + 4} ${x - 9} ${y - 3} ${x} ${y - 16}Z`;

/** The sun, clipped under the horizon line (the half disc of the icon), with its face. */
export function SceneSun({ frame }: Props) {
  const sun = useAnimatedProps(() => {
    const s = frame.value.sun;
    return { matrix: translateRotateScale(0, s.y, s.rot, s.sx, s.sy) };
  });
  return (
    <>
      <Defs>
        <ClipPath id="hz">
          <Rect x={-400} y={-600} width={800} height={662.5} />
        </ClipPath>
      </Defs>
      <G clipPath="url(#hz)">
        <AnimatedG animatedProps={sun}>
          <Circle cx={0} cy={0} r={150} fill={C.OR} />
          <SceneFace frame={frame} />
          {DROPS.map(([x, y], i) => (
            <Drop key={i} index={i} d={dropPath(x, y)} frame={frame} />
          ))}
        </AnimatedG>
      </G>
    </>
  );
}

function Drop({ index, d, frame }: { index: number; d: string; frame: SharedValue<Frame> }) {
  const props = useAnimatedProps(() => {
    const drop = frame.value.sweat[index]!;
    return { opacity: drop.opacity, matrix: translate(0, drop.dy) };
  });
  return <AnimatedPath d={d} fill={C.SW} opacity={0} animatedProps={props} />;
}
