import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import type { WorkoutEvent, WorkoutState } from '@/domain/workout-machine';
import { spacing } from '@/theme';

type Props = {
  state: WorkoutState;
  send: (e: WorkoutEvent) => void;
  showOverview: boolean;
  onToggleOverview: () => void;
  /** Shown when the current exercise can be replaced. */
  onReplace?: () => void;
};

/** Pause, skip or replace the exercise, open its card, the set list, finish now. */
export function Controls({ state, send, showOverview, onToggleOverview, onReplace }: Props) {
  const now = () => Date.now();
  const step = state.steps[state.cursor];
  const canPause = ['work', 'rest', 'awaitingStart'].includes(state.phase);

  const finish = () =>
    Alert.alert(
      'Finish now?',
      state.validated
        ? 'The day is already validated.'
        : 'The session is saved, but the day is only validated after 5 minutes.',
      [
        { text: 'Keep going', style: 'cancel' },
        { text: 'Finish', onPress: () => send({ type: 'FINISH', now: now() }) },
      ],
    );

  return (
    <View style={styles.grid}>
      {canPause ? (
        <Small label="Pause" onPress={() => send({ type: 'PAUSE', now: now() })} />
      ) : null}
      {state.phase !== 'paused' ? (
        <Small label="Skip exercise" onPress={() => send({ type: 'SKIP_EXERCISE', now: now() })} />
      ) : null}
      {onReplace ? <Small label="Replace" onPress={onReplace} /> : null}
      {step ? (
        <Small
          label="Card"
          onPress={() =>
            router.push({ pathname: '/exercise/[id]', params: { id: step.exerciseId } })
          }
        />
      ) : null}
      <Small label={showOverview ? 'Hide sets' : 'All sets'} onPress={onToggleOverview} />
      <Small label="Finish" onPress={finish} />
    </View>
  );
}

function Small({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View style={styles.cell}>
      <Button label={label} variant="secondary" onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: { flexGrow: 1 },
});
