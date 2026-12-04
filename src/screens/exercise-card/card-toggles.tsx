import { Card } from '@/components/card';
import { ToggleRow } from '@/components/toggle-row';
import { db } from '@/db/client';
import { saveOverride, setSelected } from '@/db/exercise-repository';
import type { ExerciseView } from '@/db/exercise-view';
import { selectionGroup } from '@/domain/exercise-filter';
import { useExerciseList } from '@/hooks/use-exercises';

export function CardToggles({ exercise }: { exercise: ExerciseView }) {
  const all = useExerciseList();
  return (
    <Card>
      <ToggleRow
        label="In my list"
        description={
          exercise.variantChain
            ? 'Adds the whole progression (easier and harder variants).'
            : undefined
        }
        value={exercise.selected}
        onChange={(selected) => setSelected(db, selectionGroup(exercise, all), selected)}
      />
      <ToggleRow
        label="Favourite"
        value={exercise.favorite}
        onChange={(favorite) => saveOverride(db, exercise.id, { favorite })}
      />
    </Card>
  );
}
