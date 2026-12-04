import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ChipGroup } from '@/components/chip-group';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import { suggestedTestKg } from '@/domain/calibration';
import type { WorkoutEvent, WorkoutState } from '@/domain/workout-machine';
import { spacing } from '@/theme';

const RIR = [
  { value: '0', label: '0' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3+' },
] as const;

type Props = {
  state: WorkoutState;
  index: number;
  emptyKg: number;
  send: (e: WorkoutEvent) => void;
};

/**
 * F9: the test set of a loaded exercise. The load also becomes the planned load of the next sets;
 * the session end turns load × reps × reps in reserve into the working load.
 */
export function CalibrationForm({ state, index, emptyKg, send }: Props) {
  const step = state.steps[index]!;
  const record = state.records[index]!;
  const [kg, setKg] = useState(record.doneKg ?? suggestedTestKg(emptyKg));
  const [reps, setReps] = useState(record.doneReps ?? 8);
  const [rir, setRir] = useState(record.repsInReserve ?? 2);

  const commit = (v: { kg: number; reps: number; rir: number }) => {
    send({
      type: 'EDIT_SET',
      index,
      patch: { doneKg: v.kg, doneReps: v.reps, repsInReserve: v.rir },
    });
    send({
      type: 'SET_PLANNED_LOAD',
      itemIndex: step.itemIndex,
      exerciseId: step.exerciseId,
      loadKg: v.kg,
    });
  };
  const save = (patch: { kg?: number; reps?: number; rir?: number }) => {
    const next = { kg: patch.kg ?? kg, reps: patch.reps ?? reps, rir: patch.rir ?? rir };
    setKg(next.kg);
    setReps(next.reps);
    setRir(next.rir);
    commit(next);
  };

  // The values shown count even when the user does not touch them.
  const unsaved = record.doneKg === null;
  useEffect(() => {
    if (unsaved) commit({ kg, reps, rir });
    // Once, when the form appears for a test set without recorded values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card style={styles.card}>
      <SectionHeader
        title="How did the test set go?"
        hint="Enter the weight you used (the whole bar, or one dumbbell) and your reps: the next sets get their load from it."
      />
      <Stepper
        label="Load"
        value={kg}
        step={0.5}
        max={300}
        unit="kg"
        onChange={(v) => save({ kg: v })}
      />
      <Stepper
        label="Reps done"
        value={reps}
        min={1}
        max={30}
        onChange={(v) => save({ reps: v })}
      />
      <AppText variant="label" tone="muted">
        Reps left in the tank
      </AppText>
      <ChipGroup
        options={RIR}
        value={`${Math.min(3, rir)}` as (typeof RIR)[number]['value']}
        onChange={(v) => save({ rir: Number(v) })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
