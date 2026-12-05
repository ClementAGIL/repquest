import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { db } from '@/db/client';
import { setSelected } from '@/db/exercise-repository';
import type { ExerciseView } from '@/db/exercise-view';
import { filterExercises, selectionGroup, type ExerciseFilter } from '@/domain/exercise-filter';
import { useEquipmentNames } from '@/hooks/use-equipment-names';
import { useExerciseList } from '@/hooks/use-exercises';
import { colors, spacing } from '@/theme';

import { ExerciseRow } from './exercise-row';
import { ExercisesHeader } from './exercises-header';

/** Ticks not yet seen in the list: they apply to the list they were made on only. */
type Pending = { on: ExerciseView[]; checked: ReadonlyMap<string, boolean> };

export function ExercisesScreen() {
  const exercises = useExerciseList();
  const { nameOf, owned } = useEquipmentNames();
  const [filter, setFilter] = useState<ExerciseFilter>({
    query: '',
    category: 'all',
    scope: 'mine',
    muscle: 'all',
    media: 'any',
  });
  const [pending, setPending] = useState<Pending>({ on: [], checked: new Map() });
  // Once the database answers, the list is rebuilt and the pending ticks are dropped.
  const ticks = pending.on === exercises ? pending.checked : null;
  const shown = useMemo(
    () => filterExercises(exercises, owned, filter),
    [exercises, owned, filter],
  );

  // Latest list for the (stable) toggle: a new callback would re-render every row.
  const latest = useRef(exercises);
  useEffect(() => {
    latest.current = exercises;
  }, [exercises]);
  const toggle = useCallback((e: ExerciseView, checked: boolean) => {
    const list = latest.current;
    const ids = selectionGroup(e, list);
    // The check box answers at once; the write follows on the next frame.
    setPending((p) => {
      const map = new Map(p.on === list ? p.checked : []);
      ids.forEach((id) => map.set(id, checked));
      return { on: list, checked: map };
    });
    requestAnimationFrame(() => setSelected(db, ids, checked));
  }, []);
  const open = useCallback(
    (e: ExerciseView) => router.push({ pathname: '/exercise/[id]', params: { id: e.id } }),
    [],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={shown}
        extraData={ticks}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => (
          <ExerciseRow
            exercise={item}
            checked={ticks?.get(item.id) ?? item.selected}
            nameOf={nameOf}
            onOpen={open}
            onToggle={toggle}
          />
        )}
        ListHeaderComponent={
          <ExercisesHeader filter={filter} onChange={setFilter} count={shown.length} />
        }
        ListEmptyComponent={
          <AppText tone="muted">
            {filter.scope === 'mine' &&
            !filter.query &&
            filter.muscle === 'all' &&
            filter.media === 'any'
              ? 'Your list is empty. Switch to "Available" to add exercises.'
              : 'No exercise matches.'}
          </AppText>
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        initialNumToRender={20}
        windowSize={11}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.xxs },
});
