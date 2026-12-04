import { Pressable, StyleSheet } from 'react-native';

import { Checkbox } from '@/components/checkbox';
import { minTouchTarget } from '@/theme';

type Props = { checked: boolean; label: string; onPress: () => void };

/** A standalone check box with its own touch target (e.g. at the end of a navigable row). */
export function CheckboxButton({ checked, label, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={styles.target}
    >
      <Checkbox checked={checked} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
