import { useState } from 'react';
import { FlatList, Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import { programInput } from '@/db/program-repository';
import {
  remainingSets,
  replacementCandidates,
  replacementSteps,
} from '@/domain/exercise-replacement';
import type { ExerciseDef } from '@/domain/exercise';
import type { DayProgram } from '@/domain/program';
import type { WorkoutEvent, WorkoutState } from '@/domain/workout-machine';
import { colors, spacing } from '@/theme';

type Props = {
  state: WorkoutState;
  program: DayProgram;
  itemIndex: number;
  send: (e: WorkoutEvent) => void;
  onClose: () => void;
};

const now = () => Date.now();

/** Picks another exercise of the same category for the remaining sets of the current one. */
export function ReplaceSheet({ state, program, itemIndex, send, onClose }: Props) {
  const [data] = useState(() => {
    const input = programInput(db, program.date);
    const current = state.steps.find((s) => s.itemIndex === itemIndex)?.exerciseId;
    const def = input.exercises.find((e) => e.id === current);
    const inSession = new Set(state.steps.map((s) => s.exerciseId));
    return { input, candidates: def ? replacementCandidates(def, input.exercises, inSession) : [] };
  });

  const pick = (e: ExerciseDef) => {
    const item = program.items[itemIndex];
    const at = { itemIndex, block: item?.block ?? 1, sets: remainingSets(state, itemIndex) };
    const { progress, settings } = data.input;
    const steps = replacementSteps(e, progress.get(e.id), settings, at);
    send({ type: 'REPLACE_EXERCISE', itemIndex, steps, now: now() });
    onClose();
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Card style={styles.card}>
          <SectionHeader title="Replace with" hint="Same kind of exercise, for the sets left." />
          {data.candidates.length === 0 ? (
            <AppText tone="muted">No other exercise of this kind in your list.</AppText>
          ) : (
            <FlatList
              style={styles.list}
              data={data.candidates}
              keyExtractor={(e) => e.id}
              renderItem={({ item }) => <ListRow title={item.name} onPress={() => pick(item)} />}
            />
          )}
          <Button label="Cancel" variant="secondary" onPress={onClose} />
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.scrim,
  },
  card: { gap: spacing.md, maxHeight: '80%' },
  list: { flexGrow: 0 },
});
