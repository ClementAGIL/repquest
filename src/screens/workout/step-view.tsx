import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { PlannedItem } from '@/domain/program';
import { shownIndex, type WorkoutEvent, type WorkoutState } from '@/domain/workout-machine';
import { spacing } from '@/theme';
import { formatDuration } from '@/utils/format';

import { CalibrationIntro } from './calibration-intro';
import { ExerciseGuide } from './exercise-guide';
import { setLabel, stepTarget } from './step-labels';
import type { WorkoutContext } from './use-workout-context';

type Props = {
  state: WorkoutState;
  now: number;
  ctx: WorkoutContext;
  /** Type of the planned item of the current step (circuits and intervals count rounds). */
  itemType: PlannedItem['type'] | undefined;
  send: (e: WorkoutEvent) => void;
};

const PHASE_TITLE: Partial<Record<WorkoutState['phase'], string>> = {
  ready: 'Ready?',
  awaitingStart: 'Ready?',
  countdown: 'Get ready',
  work: 'Go',
  rest: 'Rest · next set',
  transition: 'Next exercise',
  paused: 'Paused',
};

/** Phases before a set starts: room for the full guide and the test-set explanation. */
const WAITING: readonly WorkoutState['phase'][] = ['ready', 'awaitingStart', 'transition'];

function timerText(state: WorkoutState, now: number): string | null {
  const remaining = state.endsAt === null ? null : Math.max(0, state.endsAt - now);
  if (state.phase === 'countdown') return `${Math.max(1, Math.ceil((remaining ?? 0) / 1000))}`;
  if (remaining !== null) return formatDuration(remaining / 1000);
  return state.phase === 'work' ? formatDuration((now - state.phaseStartedAt) / 1000) : null;
}

/**
 * The step in large: name, set X / N, target, load, timer, main button, then how to do it. During a
 * rest between sets it shows the upcoming set, so its load can be prepared.
 */
export function StepView({ state, now, ctx, itemType, send }: Props) {
  const index = shownIndex(state);
  const step = state.steps[index];
  if (!step) return null;
  const waiting = WAITING.includes(state.phase);
  const timer = timerText(state, now);
  const load = ctx.loadOf(step);

  return (
    <View style={styles.step}>
      <AppText variant="label" tone="accent">
        {PHASE_TITLE[state.phase] ?? ''}
      </AppText>
      <AppText variant="title" accessibilityRole="header">
        {ctx.nameOf(step.exerciseId)}
      </AppText>
      <AppText tone="muted">{setLabel(state, index, itemType)}</AppText>
      <AppText variant="heading">{stepTarget(step)}</AppText>
      {load ? <AppText variant="bodyStrong">{load}</AppText> : null}
      {timer ? (
        <AppText variant="timer" style={styles.timer} accessibilityLiveRegion="polite">
          {timer}
        </AppText>
      ) : null}
      <MainAction state={state} send={send} />
      {step.isCalibration && waiting ? (
        <CalibrationIntro suggestedLoad={ctx.testLoadOf(step.exerciseId)} />
      ) : step.isCalibration ? (
        <AppText variant="caption" tone="accent">
          Test set: as many clean reps as you can, stop with 1 or 2 left.
        </AppText>
      ) : null}
      <ExerciseGuide
        key={step.exerciseId}
        exercise={ctx.defs.get(step.exerciseId)}
        compact={!waiting}
      />
    </View>
  );
}

function MainAction({ state, send }: Pick<Props, 'state' | 'send'>) {
  const step = state.steps[state.cursor];
  switch (state.phase) {
    case 'ready':
    case 'awaitingStart':
      return (
        <Button
          label="Start the set"
          onPress={() => send({ type: 'START_SET', now: Date.now() })}
        />
      );
    case 'work':
      return step?.end === 'manual' ? (
        <Button label="Set done" onPress={() => send({ type: 'SET_DONE', now: Date.now() })} />
      ) : null;
    case 'rest':
    case 'transition':
      return (
        <View style={styles.row}>
          <View style={styles.flex}>
            <Button
              label="+15 s"
              variant="secondary"
              onPress={() => send({ type: 'ADD_REST', now: Date.now() })}
            />
          </View>
          <View style={styles.flex}>
            <Button
              label="Skip rest"
              onPress={() => send({ type: 'SKIP_REST', now: Date.now() })}
            />
          </View>
        </View>
      );
    case 'paused':
      return <Button label="Resume" onPress={() => send({ type: 'RESUME', now: Date.now() })} />;
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  step: { gap: spacing.sm },
  timer: { textAlign: 'center', marginVertical: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
