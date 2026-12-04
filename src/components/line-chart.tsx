import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { chartColors, colors, spacing } from '@/theme';

export type LinePoint = { key: string; value: number; description: string };

type Props = { points: readonly LinePoint[]; height?: number };

const PAD = 8;
const MARKER = 4;

/**
 * One series over time: 2 px line, 8 px markers, recessive baseline. Tap near a point to read it
 * (the latest one is selected by default). Needs at least one point.
 */
export function LineChart({ points, height = 140 }: Props) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(points.length - 1);
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const x = (i: number) =>
    points.length === 1 ? width / 2 : PAD + (i * (width - 2 * PAD)) / (points.length - 1);
  const y = (v: number) => PAD + (1 - (v - min) / span) * (height - 2 * PAD);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.value)}`).join(' ');
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View style={styles.wrap}>
      <AppText variant="label">{points[selected]?.description ?? ''}</AppText>
      <View style={{ height }} onLayout={onLayout}>
        {width > 0 ? (
          <Svg width={width} height={height}>
            <Line
              x1={0}
              x2={width}
              y1={height - 1}
              y2={height - 1}
              stroke={chartColors.grid}
              strokeWidth={1}
            />
            <Path d={path} stroke={chartColors.series} strokeWidth={2} fill="none" />
            {points.map((p, i) => (
              <Circle
                key={p.key}
                cx={x(i)}
                cy={y(p.value)}
                r={i === selected ? MARKER + 2 : MARKER}
                fill={i === selected ? chartColors.series : colors.surface}
                stroke={chartColors.series}
                strokeWidth={2}
              />
            ))}
          </Svg>
        ) : null}
        <View style={StyleSheet.absoluteFill}>
          <View style={styles.hits}>
            {points.map((p, i) => (
              <Pressable
                key={p.key}
                style={styles.hit}
                onPress={() => setSelected(i)}
                accessibilityRole="button"
                accessibilityLabel={p.description}
                accessibilityState={{ selected: i === selected }}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  hits: { flex: 1, flexDirection: 'row' },
  hit: { flex: 1 },
});
