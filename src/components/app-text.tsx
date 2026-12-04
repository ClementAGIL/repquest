import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, typography, type TypographyVariant } from '@/theme';

type Props = TextProps & {
  variant?: TypographyVariant;
  tone?: 'default' | 'muted' | 'accent' | 'onAccent';
};

const toneColor = {
  default: colors.text,
  muted: colors.textMuted,
  accent: colors.accent,
  onAccent: colors.onAccent,
} as const;

/** The only text primitive: applies brand typography and theme colors. */
export function AppText({ variant = 'body', tone = 'default', style, ...rest }: Props) {
  return (
    <Text style={[typography[variant], { color: toneColor[tone] }, styles.base, style]} {...rest} />
  );
}

const styles = StyleSheet.create({
  base: { includeFontPadding: false },
});
