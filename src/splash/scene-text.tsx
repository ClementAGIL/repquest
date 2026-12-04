import { useAnimatedProps, type SharedValue } from 'react-native-reanimated';

import { fontFamily } from '@/theme';

import { AnimatedText } from './animated-svg';
import { C, type Frame } from './splash-frame';
import { translate } from './splash-geometry';

type Props = { frame: SharedValue<Frame> };

/** "RepQuest" and "for a better you" under the final pose. */
export function SceneText({ frame }: Props) {
  const name = useAnimatedProps(() => ({
    opacity: frame.value.name.opacity,
    matrix: translate(0, frame.value.name.dy),
  }));
  const tagline = useAnimatedProps(() => ({
    opacity: frame.value.tagline.opacity,
    matrix: translate(0, frame.value.tagline.dy),
  }));
  return (
    <>
      <AnimatedText
        x={0}
        y={300}
        textAnchor="middle"
        fontFamily={fontFamily.display}
        fontSize={88}
        fill={C.TX}
        opacity={0}
        animatedProps={name}
      >
        RepQuest
      </AnimatedText>
      <AnimatedText
        x={0}
        y={352}
        textAnchor="middle"
        fontFamily={fontFamily.bodyMedium}
        fontSize={34}
        fill={C.ST}
        opacity={0}
        animatedProps={tagline}
      >
        for a better you
      </AnimatedText>
    </>
  );
}
