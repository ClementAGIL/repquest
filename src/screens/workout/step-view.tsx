import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { WorkoutEvent, WorkoutState } from '@/domain/workout-machine';
import { spacing } from '@/theme';
import { formatDuration } from '@/utils/format';

import type { PlannedItem } from '@/domain/program';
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
  rest: 'Rest',
  transition: 'Next exercise',
  paused: 'Paused',
};

/** The current exercise in large: name, set X / N, target, load, timer, main button. */
export function StepView({ state, now, ctx, itemType, send }: Props) {
  const step = state.steps[state.cursor];
  if (!step) return null;
  const def = ctx.defs.get(step.exerciseId);
  const remaining = state.endsAt === null ? null : Math.max(0, state.endsAt - now);
  const elapsed = now - state.phaseStartedAt;
  const timer =
    state.phase === 'countdown'
      ? `${Math.max(1, Math.ceil((remaining ?? 0) / 1000))}`
      : remaining !== null
        ? formatDuration(remaining / 1000)
        : state.phase === 'work'
          ? formatDuration(elapsed / 1000)
          : null;
  const load = ctx.loadOf(step);

  return (
    <View style={styles.step}>
      <AppText variant="label" tone="accent">
        {PHASE_TITLE[state.phase] ?? ''}
      </AppText>
      <AppText variant="title" accessibilityRole="header">
        {ctx.nameOf(step.exerciseId)}
      </AppText>
      <AppText tone="muted">{setLabel(state, itemType)}</AppText>
      <AppText variant="heading">{stepTarget(step)}</AppText>
      {load ? <AppText>{load}</AppText> : null}
      {step.isCalibration ? (
        <AppText variant="caption" tone="accent">
          Test set: choose a load you can lift 6 to 12 times cleanly, stop with 1 or 2 reps left.
        </AppText>
      ) : def?.cue ? (
        <AppText variant="caption" tone="muted">
          {def.cue}
        </AppText>
      ) : null}
      {timer ? (
        <AppText variant="timer" style={styles.timer} accessibilityLiveRegion="polite">
          {timer}
        </AppText>
      ) : null}
      <MainAction state={state} send={send} />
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
