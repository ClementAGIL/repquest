import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { formatNumber } from '@/utils/format';
import { colors, minTouchTarget, radius, spacing } from '@/theme';

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  unit?: string;
};

/** − value + control for small numbers (reps, kg, counts). */
export function Stepper({ label, value, onChange, step = 1, min = 0, max = 999, unit }: Props) {
  const set = (next: number) => onChange(Math.min(max, Math.max(min, Number(next.toFixed(3)))));
  const text = `${formatNumber(value)}${unit ? ` ${unit}` : ''}`;
  return (
    <View style={styles.row}>
      <AppText style={styles.label}>{label}</AppText>
      <View style={styles.controls}>
        <StepButton
          symbol="−"
          label={`Decrease ${label}`}
          disabled={value <= min}
          onPress={() => set(value - step)}
        />
        <AppText variant="bodyStrong" style={styles.value} accessibilityLabel={`${label}: ${text}`}>
          {text}
        </AppText>
        <StepButton
          symbol="+"
          label={`Increase ${label}`}
          disabled={value >= max}
          onPress={() => set(value + step)}
        />
      </View>
    </View>
  );
}

type ButtonProps = { symbol: string; label: string; disabled: boolean; onPress: () => void };

function StepButton({ symbol, label, disabled, onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText variant="heading">{symbol}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouchTarget },
  label: { flex: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  value: { minWidth: 72, textAlign: 'center' },
  button: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: colors.border },
  disabled: { opacity: 0.35 },
});
