import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { StepDots } from '@/components/step-dots';
import { colors, spacing } from '@/theme';

import { ONBOARDING_STEPS, stepIndex, type OnboardingStep } from './steps';

type Props = {
  step: OnboardingStep;
  title: string;
  intro?: string;
  children: ReactNode;
  nextLabel?: string;
  onNext: () => void;
  nextDisabled?: boolean;
  /** Shown above the buttons (e.g. why Next is disabled). */
  footer?: ReactNode;
  /** False for steps that render their own virtualised list. */
  scroll?: boolean;
};

/** Common layout of an onboarding step: progress, title, body, Back / Next. */
export function OnboardingFrame({ step, title, intro, children, scroll = true, ...footer }: Props) {
  const header = (
    <>
      <StepDots count={ONBOARDING_STEPS.length} current={stepIndex(step)} />
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      {intro ? <AppText tone="muted">{intro}</AppText> : null}
    </>
  );
  return (
    <SafeAreaView style={styles.safe}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {header}
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.body, styles.fill]}>
          {header}
          {children}
        </View>
      )}
      <Footer {...footer} />
    </SafeAreaView>
  );
}

type FooterProps = Pick<Props, 'nextLabel' | 'onNext' | 'nextDisabled' | 'footer'>;

function Footer({ nextLabel = 'Next', onNext, nextDisabled, footer }: FooterProps) {
  return (
    <View style={styles.footer}>
      {footer}
      <View style={styles.buttons}>
        <View style={styles.button}>
          <Button label="Back" variant="secondary" onPress={() => router.back()} />
        </View>
        <View style={styles.button}>
          <Button label={nextLabel} onPress={onNext} disabled={nextDisabled} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  body: { padding: spacing.lg, gap: spacing.lg },
  footer: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  buttons: { flexDirection: 'row', gap: spacing.md },
  button: { flex: 1 },
});
