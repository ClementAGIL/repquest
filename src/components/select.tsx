import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { colors, minTouchTarget, radius, spacing } from '@/theme';

type Option<T extends string> = { value: T; label: string };
type Props<T extends string> = {
  /** What is chosen ("Body part"), shown above the value and as the list title. */
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Drop-down: a field with the current choice; tapping it lists the options. */
export function Select<T extends string>({ label, options, value, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value)?.label ?? '';
  const pick = (v: T) => {
    setOpen(false);
    onChange(v);
  };
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        accessibilityHint="Opens the list of choices"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <View style={styles.text}>
          <AppText variant="caption" tone="muted">
            {label}
          </AppText>
          <AppText numberOfLines={1}>{current}</AppText>
        </View>
        <AppText tone="muted">▾</AppText>
      </Pressable>
      {open ? (
        <Modal transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
            {/* Taps inside the card do not close the list. */}
            <Card style={styles.card} onStartShouldSetResponder={() => true}>
              <AppText variant="heading" accessibilityRole="header">
                {label}
              </AppText>
              <FlatList
                style={styles.list}
                data={options}
                keyExtractor={(o) => o.value}
                renderItem={({ item }) => {
                  const selected = item.value === value;
                  return (
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      onPress={() => pick(item.value)}
                      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
                    >
                      <AppText variant={selected ? 'bodyStrong' : 'body'} style={styles.text}>
                        {item.label}
                      </AppText>
                      {selected ? <AppText tone="accent">✓</AppText> : null}
                    </Pressable>
                  );
                }}
              />
            </Card>
          </Pressable>
        </Modal>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  text: { flex: 1 },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.scrim,
  },
  card: { gap: spacing.md, maxHeight: '80%' },
  list: { flexGrow: 0 },
  option: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
});
