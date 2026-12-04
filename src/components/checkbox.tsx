import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, radius } from '@/theme';

type Props = { checked: boolean; size?: number };

/** Visual check box; the pressable row around it owns the touch and accessibility state. */
export function Checkbox({ checked, size = 26 }: Props) {
  return (
    <View
      style={[
        styles.box,
        { width: size, height: size },
        checked ? styles.checked : styles.unchecked,
      ]}
    >
      {checked ? (
        <AppText variant="bodyStrong" tone="onAccent" style={{ fontSize: size * 0.6 }}>
          ✓
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.accent },
  unchecked: { borderWidth: 2, borderColor: colors.steelDark },
});
