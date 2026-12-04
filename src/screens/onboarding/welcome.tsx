import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { colors, spacing } from '@/theme';

import { stepHref } from './steps';

export function WelcomeStep() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.brand}>
        <AppText variant="hero" accessibilityRole="header">
          RepQuest
        </AppText>
        <AppText variant="label" tone="muted">
          for a better you
        </AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="heading">5 minutes a day is enough to start.</AppText>
        <AppText tone="muted">
          Train at home every day. Five minutes validate the day; the planned session takes 10 to 15
          minutes in short blocks, and the app raises the difficulty for you.
        </AppText>
        <Card>
          <AppText variant="bodyStrong">Train safely</AppText>
          <AppText variant="caption" tone="muted">
            No max loads and never to failure: without a spotter, bench exercises keep 2 to 3 reps
            in reserve. Stop if something hurts. This app is not medical advice.
          </AppText>
        </Card>
        <Button label="Get started" onPress={() => router.push(stepHref('profile'))} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  brand: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  body: { gap: spacing.lg },
});
