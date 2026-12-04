import { memo } from 'react';

import { CheckboxButton } from '@/components/checkbox-button';
import { ListRow } from '@/components/list-row';
import type { ExerciseView } from '@/db/exercise-view';
import { CATEGORY_LABELS } from '@/domain/exercise-selection';
import { prescriptionLabel, requirementLabel } from '@/utils/exercise-labels';

type Props = {
  exercise: ExerciseView;
  nameOf: (id: string) => string;
  onOpen: (e: ExerciseView) => void;
  onToggle: (e: ExerciseView) => void;
};

export const ExerciseRow = memo(function ExerciseRow({
  exercise,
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
      title={`${exercise.name}${exercise.favorite ? ' ★' : ''}`}
      subtitle={subtitle}
      onPress={() => onOpen(exercise)}
      right={
        <CheckboxButton
          checked={exercise.selected}
          label={`${exercise.name} in my list`}
          onPress={() => onToggle(exercise)}
        />
      }
    />
  );
});
