import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import type { ExerciseView } from '@/db/exercise-view';
import { CATEGORY_LABELS } from '@/domain/exercise-selection';
import { useEquipmentNames } from '@/hooks/use-equipment-names';
import { spacing } from '@/theme';
import { prescriptionLabel, requirementLabel } from '@/utils/exercise-labels';

export function CardInfo({ exercise }: { exercise: ExerciseView }) {
  const { nameOf } = useEquipmentNames();
  return (
    <Card style={styles.card}>
      <AppText variant="label" tone="accent">
        {[CATEGORY_LABELS[exercise.category], prescriptionLabel(exercise)].join(' · ')}
      </AppText>
      {exercise.cue ? <AppText variant="bodyStrong">{exercise.cue}</AppText> : null}
      {exercise.instructions.map((step, i) => (
        <AppText key={i} tone="muted">
          {i + 1}. {step}
        </AppText>
      ))}
      <Line label="Equipment" value={requirementLabel(exercise.requires, nameOf)} />
      {exercise.muscles.length > 0 ? (
        <Line label="Muscles" value={exercise.muscles.join(', ')} />
      ) : null}
      {exercise.orphaned ? (
        <AppText variant="caption" tone="muted">
          No longer in the imported library; kept because it is in your list or history.
        </AppText>
      ) : null}
    </Card>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <AppText variant="caption">
      <AppText variant="caption" tone="muted">
        {label}:{' '}
      </AppText>
      {value}
    </AppText>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
});
