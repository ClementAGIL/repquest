import { useMemo, useState } from 'react';

import { db } from '@/db/client';
import { equipmentQuery, ownedEquipmentIds } from '@/db/equipment-repository';
import { exerciseListQuery, setSelected } from '@/db/exercise-repository';
import { mergeExercise } from '@/db/exercise-view';
import { getActiveVariants } from '@/db/settings-repository';
import {
  initialSelection,
  missingByCategory,
  selectionChanges,
  selectionItems,
} from '@/domain/exercise-selection';

function loadItems() {
  const exercises = exerciseListQuery(db)
    .all()
    .map((r) => mergeExercise(r.exercise, r.override));
  const owned = ownedEquipmentIds(equipmentQuery(db).all());
  return selectionItems(exercises, owned, getActiveVariants(db));
}

/**
 * Draft of the user's exercise list over the unlocked exercises (read once on mount),
 * saved explicitly with `save()`.
 */
export function useExerciseSelection() {
  const [items] = useState(loadItems);
  const [selected, setSelectedKeys] = useState(() => initialSelection(items));
  const missing = useMemo(() => missingByCategory(items, selected), [items, selected]);

  const toggle = (key: string) =>
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  const save = () => {
    const { select, deselect } = selectionChanges(items, selected);
    setSelected(db, select, true);
    setSelected(db, deselect, false);
  };

  return { items, selected, toggle, missing, save };
}
