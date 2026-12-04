import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import type { SetRecord, WorkoutState } from '@/domain/workout-machine';
import { colors, spacing } from '@/theme';

type Patch = Partial<Omit<SetRecord, 'done' | 'doneAt'>>;
type Props = {
  state: WorkoutState;
  index: number;
  onSave: (p: Patch) => void;
  onClose: () => void;
};

/** Correct a set when it deviated from the plan (minimal input: planned values by default). */
export function EditSetDialog({ state, index, onSave, onClose }: Props) {
  const step = state.steps[index]!;
  const record = state.records[index]!;
  const timed = step.seconds !== null;
  const [value, setValue] = useState(
    (timed ? (record.doneSeconds ?? step.seconds) : (record.doneReps ?? step.reps)) ?? 0,
  );
  const [kg, setKg] = useState(record.doneKg ?? step.loadKg);

  const save = () => {
    const load = kg === null ? {} : { doneKg: kg };
    onSave(timed ? { doneSeconds: value, ...load } : { doneReps: value, ...load });
    onClose();
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Card style={styles.card}>
          <SectionHeader title="Correct this set" hint="Only if it did not go as planned." />
          <Stepper
            label={timed ? 'Seconds' : 'Reps'}
            value={value}
            step={timed ? 5 : 1}
            max={timed ? 3600 : 100}
            onChange={setValue}
          />
          {kg !== null ? (
            <Stepper label="Load" value={kg} step={0.5} max={300} unit="kg" onChange={setKg} />
          ) : null}
          <View style={styles.buttons}>
            <View style={styles.flex}>
              <Button label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={styles.flex}>
              <Button label="Save" onPress={save} />
            </View>
          </View>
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
  card: { gap: spacing.md },
  buttons: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
