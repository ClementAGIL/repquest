import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { colors, spacing } from '@/theme';

type Props = {
  title: string;
  ok: boolean | null;
  detail: string;
  fixLabel?: string;
  onFix?: () => void;
};

/** A green / red light with what it means and, when red, a button to fix it. */
export function HealthRow({ title, ok, detail, fixLabel = 'Fix', onFix }: Props) {
  const tone = ok === null ? colors.textMuted : ok ? colors.success : colors.danger;
  return (
    <View style={styles.row} accessible accessibilityLabel={`${title}: ${ok ? 'OK' : 'to fix'}`}>
      <View style={[styles.light, { backgroundColor: tone }]} />
      <View style={styles.text}>
        <AppText>{title}</AppText>
        <AppText variant="caption" tone="muted">
          {detail}
        </AppText>
      </View>
      {onFix && ok !== true ? (
        <Button label={fixLabel} variant="secondary" onPress={onFix} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  light: { width: 12, height: 12, borderRadius: 6 },
  text: { flex: 1, gap: spacing.xs },
});
