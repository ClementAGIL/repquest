import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Card } from '@/components/card';
import { ChipGroup } from '@/components/chip-group';
import { CommitField } from '@/components/commit-field';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import { db } from '@/db/client';
import { saveOverride, type OverridePatch } from '@/db/exercise-repository';
import type { ExerciseView } from '@/db/exercise-view';
import type { SetEndMode } from '@/domain/types';
import { spacing } from '@/theme';

const END_MODES = [
  { value: 'manual', label: 'I tap when done' },
  { value: 'tempo', label: 'Tempo timer' },
] as const satisfies readonly { value: SetEndMode; label: string }[];

const nonEmpty = (max: number) => (text: string) => {
  const t = text.trim();
  return t.length > 0 && t.length <= max ? t : null;
};

/** The user's edits; stored as overrides so library updates never overwrite them. */
export function CardSettings({ exercise }: { exercise: ExerciseView }) {
  const [draft, setDraft] = useState({
    repMin: exercise.repMin ?? 8,
    repMax: exercise.repMax ?? 12,
    endMode: exercise.endMode,
    tempo: exercise.tempoSecPerRep ?? 3,
  });
  const save = (patch: Partial<typeof draft>, override: OverridePatch) => {
    setDraft((d) => ({ ...d, ...patch }));
    saveOverride(db, exercise.id, override);
  };

  return (
    <Card style={styles.card}>
      <SectionHeader title="My settings" />
      <CommitField
        label="Name"
        initialText={exercise.name}
        maxLength={80}
        parse={nonEmpty(80)}
        onCommit={(name) => saveOverride(db, exercise.id, { name })}
        errorMessage="A name is required."
      />
      <CommitField
        label="Key cue"
        initialText={exercise.cue}
        multiline
        maxLength={200}
        parse={(t) => t.trim().slice(0, 200)}
        onCommit={(cue) => saveOverride(db, exercise.id, { cue })}
        errorMessage=""
      />
      {exercise.kind === 'reps' ? (
        <>
          <Stepper
            label="Reps from"
            value={draft.repMin}
            min={1}
            max={draft.repMax}
            onChange={(repMin) => save({ repMin }, { repMin })}
          />
          <Stepper
            label="Reps up to"
            value={draft.repMax}
            min={draft.repMin}
            max={100}
            onChange={(repMax) => save({ repMax }, { repMax })}
          />
          <ChipGroup
            options={END_MODES}
            value={draft.endMode}
            onChange={(endMode) => save({ endMode }, { endMode })}
          />
          {draft.endMode === 'tempo' ? (
            <Stepper
              label="Seconds per rep"
              value={draft.tempo}
              min={1}
              max={10}
              step={0.5}
              unit="s"
              onChange={(tempo) => save({ tempo }, { tempoSecPerRep: tempo })}
            />
          ) : null}
        </>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
