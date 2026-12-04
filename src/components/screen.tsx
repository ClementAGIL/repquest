import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { colors, spacing } from '@/theme';

type Props = {
  title?: string;
  children: ReactNode;
  /** Set to false for screens that manage their own scrolling (lists). */
  scroll?: boolean;
  /** True under a native header, which already handles the top inset. */
  underHeader?: boolean;
};

/** Standard screen frame: safe area, background, padding and optional title. */
export function Screen({ title, children, scroll = true, underHeader = false }: Props) {
  const content = (
    <>
      {title ? (
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
      ) : null}
      {children}
    </>
  );
  return (
    <SafeAreaView
      style={styles.safe}
      edges={underHeader ? ['left', 'right'] : ['top', 'left', 'right']}
    >
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
});
