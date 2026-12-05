import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { CheckboxButton } from '@/components/checkbox-button';
import { ListRow } from '@/components/list-row';
import type { ExerciseView } from '@/db/exercise-view';
import { CATEGORY_LABELS } from '@/domain/exercise-selection';
import { spacing } from '@/theme';
import { prescriptionLabel, requirementLabel } from '@/utils/exercise-labels';

import { MediaBadges } from './media-badges';

type Props = {
  exercise: ExerciseView;
  /** Shown state of the check box: the tap's result right away, before the database answers. */
  checked: boolean;
  nameOf: (id: string) => string;
  onOpen: (e: ExerciseView) => void;
  onToggle: (e: ExerciseView, checked: boolean) => void;
};

export const ExerciseRow = memo(function ExerciseRow({
  exercise,
  checked,
  nameOf,
  onOpen,
  onToggle,
}: Props) {
  const subtitle = [
    CATEGORY_LABELS[exercise.category],
    prescriptionLabel(exercise),
    requirementLabel(exercise.requires, nameOf),
  ].join(' · ');
  return (
    <ListRow
      title={exercise.name}
      subtitle={subtitle}
      onPress={() => onOpen(exercise)}
      right={
        <View style={styles.right}>
          <MediaBadges exercise={exercise} />
          <CheckboxButton
            checked={checked}
            label={`${exercise.name} in my list`}
            onPress={() => onToggle(exercise, !checked)}
          />
        </View>
      }
    />
  );
});

const styles = StyleSheet.create({
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
