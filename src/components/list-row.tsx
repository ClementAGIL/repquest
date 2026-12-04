import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, minTouchTarget, spacing } from '@/theme';

type Props = {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityState?: { checked?: boolean; selected?: boolean };
  accessibilityRole?: 'button' | 'checkbox';
};

/** Tappable row with optional leading / trailing content and a chevron when navigable. */
export function ListRow({ title, subtitle, left, right, onPress, onLongPress, ...a11y }: Props) {
  return (
    <Pressable
      accessibilityRole={a11y.accessibilityRole ?? (onPress ? 'button' : undefined)}
      accessibilityState={a11y.accessibilityState}
      disabled={!onPress && !onLongPress}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {left}
      <View style={styles.text}>
        <AppText numberOfLines={2}>{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right ??
        (onPress && a11y.accessibilityRole !== 'checkbox' ? (
          <AppText tone="muted">›</AppText>
        ) : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchTarget + 8,
    paddingVertical: spacing.sm,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: spacing.xxs },
});
