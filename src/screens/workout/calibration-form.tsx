import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ChipGroup } from '@/components/chip-group';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import type { WorkoutEvent, WorkoutState } from '@/domain/workout-machine';
import { spacing } from '@/theme';

const RIR = [
  { value: '0', label: '0' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3+' },
] as const;

type Props = { state: WorkoutState; index: number; send: (e: WorkoutEvent) => void };

/**
 * F9: the test set of a loaded exercise. The load also becomes the planned load of the next sets;
 * the session end turns load × reps × reps in reserve into the working load.
 */
export function CalibrationForm({ state, index, send }: Props) {
  const step = state.steps[index]!;
  const record = state.records[index]!;
  const [kg, setKg] = useState(record.doneKg ?? 10);
  const [reps, setReps] = useState(record.doneReps ?? 8);
  const [rir, setRir] = useState(record.repsInReserve ?? 2);

  const save = (patch: { kg?: number; reps?: number; rir?: number }) => {
    const next = { kg: patch.kg ?? kg, reps: patch.reps ?? reps, rir: patch.rir ?? rir };
    setKg(next.kg);
    setReps(next.reps);
    setRir(next.rir);
    send({
      type: 'EDIT_SET',
      index,
      patch: { doneKg: next.kg, doneReps: next.reps, repsInReserve: next.rir },
    });
    send({ type: 'SET_PLANNED_LOAD', itemIndex: step.itemIndex, loadKg: next.kg });
  };

  return (
    <Card style={styles.card}>
      <SectionHeader
        title="How did the test set go?"
        hint="Total weight lifted (bar or one dumbbell)."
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
