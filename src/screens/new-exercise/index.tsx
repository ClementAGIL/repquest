import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ChipGroup } from '@/components/chip-group';
import { SectionHeader } from '@/components/section-header';
import { Screen } from '@/components/screen';
import { Stepper } from '@/components/stepper';
import { TextField } from '@/components/text-field';
import { ToggleRow } from '@/components/toggle-row';
import { db } from '@/db/client';
import { createCustomExercise } from '@/db/exercise-repository';
import {
  buildCustomExercise,
  DEFAULT_DRAFT,
  isDraftValid,
  type CustomExerciseDraft,
} from '@/domain/custom-exercise';
import { CATEGORIES, CATEGORY_LABELS } from '@/domain/exercise-selection';
import { spacing } from '@/theme';

import { EquipmentPicker } from './equipment-picker';

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }));
const KINDS = [
  { value: 'reps', label: 'Reps' },
  { value: 'time', label: 'Time' },
] as const;

export function NewExerciseScreen() {
  const [draft, setDraft] = useState<CustomExerciseDraft>(DEFAULT_DRAFT);
  const set = (patch: Partial<CustomExerciseDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const timed = draft.kind === 'time';

  const create = () => {
    const id = createCustomExercise(db, buildCustomExercise(draft));
    router.replace({ pathname: '/exercise/[id]', params: { id } });
  };

  return (
    <Screen underHeader>
      <TextField
        label="Name"
        value={draft.name}
        onChangeText={(name) => set({ name })}
        maxLength={120}
      />
      <ChipGroup
        options={CATEGORY_OPTIONS}
        value={draft.category}
        onChange={(category) => set({ category })}
      />
      <Card style={styles.card}>
        <ChipGroup
          options={KINDS}
          value={draft.kind}
          onChange={(kind) =>
            set(kind === 'time' ? { kind, min: 20, max: 40 } : { kind, min: 8, max: 12 })
          }
        />
        <Stepper
          label={timed ? 'Seconds from' : 'Reps from'}
          value={draft.min}
          min={timed ? 5 : 1}
          max={draft.max}
          step={timed ? 5 : 1}
          onChange={(min) => set({ min })}
        />
        <Stepper
          label={timed ? 'Seconds up to' : 'Reps up to'}
          value={draft.max}
          min={draft.min}
          max={timed ? 600 : 100}
          step={timed ? 5 : 1}
          onChange={(max) => set({ max })}
        />
        <ToggleRow
          label="Each side"
          value={draft.perSide}
          onChange={(perSide) => set({ perSide })}
        />
      </Card>
      <Card style={styles.card}>
        <SectionHeader
          title="Equipment"
          hint="Tick everything it needs; nothing means bodyweight."
        />
        <EquipmentPicker draft={draft} onChange={set} />
      </Card>
      <TextField
        label="Key cue (optional)"
        value={draft.cue}
        onChangeText={(cue) => set({ cue })}
        multiline
        maxLength={300}
      />
      <Button label="Create" onPress={create} disabled={!isDraftValid(draft)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
