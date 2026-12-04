import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { WorkoutMode } from '@/db/session-repository';
import { useAppStore } from '@/store/app-store';
import { colors, spacing } from '@/theme';

import { CalibrationForm } from './calibration-form';
import { Controls } from './controls';
import { FeelingView } from './feeling-view';
import { Overview } from './overview';
import { ReplaceSheet } from './replace-sheet';
import { StepView } from './step-view';
import { SummaryView } from './summary-view';
import { useRestEndAlert } from './use-rest-end-alert';
import { useWorkout } from './use-workout';
import { useWorkoutContext } from './use-workout-context';

const MODES: readonly WorkoutMode[] = ['full', 'minimum', 'bonus'];

/** F3: the guided workout (full-screen modal). `?mode=minimum` (or `quick=1`) for the 1-minute version. */
export function WorkoutScreen() {
  useKeepAwake();
  const params = useLocalSearchParams<{ mode?: string; quick?: string }>();
  const mode: WorkoutMode =
    params.quick === '1' ? 'minimum' : (MODES.find((m) => m === params.mode) ?? 'full');
  const { active, state, now, summary, send } = useWorkout(mode);
  const ctx = useWorkoutContext();
  const current = state?.steps[state.cursor];
  useRestEndAlert(summary ? null : state, current ? ctx.nameOf(current.exerciseId) : null);
  const playSplash = useAppStore((s) => s.playSplash);
  const [showOverview, setShowOverview] = useState(false);
  const [replacing, setReplacing] = useState(false);

  const close = () => {
    router.back();
    if (summary?.reward) playSplash('full');
  };

  if (!active || !state) {
    return (
      <Frame>
        <AppText variant="title">Nothing to do</AppText>
        <AppText tone="muted">Add exercises to your list in the Exercises tab first.</AppText>
        <Button label="Close" onPress={() => router.back()} />
      </Frame>
    );
  }
  if (summary)
    return (
      <Frame>
        <SummaryView summary={summary} onClose={close} />
      </Frame>
    );

  const step = state.steps[state.cursor];
  if (state.phase === 'feedback' && step) {
    return (
      <Frame>
        <FeelingView
          exerciseName={ctx.nameOf(step.exerciseId)}
          onPick={(value) => send({ type: 'FEELING', value, now: Date.now() })}
        />
      </Frame>
    );
  }
  // The test set of the current exercise, once done: its load sets the next sets. The form stays
  // until the following set is done, so the values can still be corrected during that set.
  const calibrationIndex = state.steps.findIndex(
    (s, i) =>
      s.isCalibration &&
      s.itemIndex === step?.itemIndex &&
      s.exerciseId === step.exerciseId &&
      state.records[i]?.done &&
      !state.records[i + 1]?.done,
  );

  const canReplace =
    step !== undefined &&
    active.program.items[step.itemIndex]?.type === 'exercise' &&
    ['ready', 'awaitingStart', 'rest', 'transition'].includes(state.phase);

  return (
    <Frame>
      <StepView
        state={state}
        now={now}
        ctx={ctx}
        itemType={step ? active.program.items[step.itemIndex]?.type : undefined}
        send={send}
      />
      {calibrationIndex !== -1 ? (
        <CalibrationForm
          key={calibrationIndex}
          state={state}
          index={calibrationIndex}
          emptyKg={ctx.emptyKgOfExercise(state.steps[calibrationIndex]!.exerciseId)}
          send={send}
        />
      ) : null}
      <Controls
        state={state}
        send={send}
        showOverview={showOverview}
        onToggleOverview={() => setShowOverview((v) => !v)}
        onReplace={canReplace ? () => setReplacing(true) : undefined}
      />
      {replacing && step ? (
        <ReplaceSheet
          state={state}
          program={active.program}
          itemIndex={step.itemIndex}
          send={send}
          onClose={() => setReplacing(false)}
        />
      ) : null}
      {showOverview ? <Overview state={state} ctx={ctx} send={send} /> : null}
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: spacing.lg },
  inner: { gap: spacing.lg },
});
