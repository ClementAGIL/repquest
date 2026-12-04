import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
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

export function ExercisesScreen() {
  const exercises = useExerciseList();
  const { nameOf, owned } = useEquipmentNames();
  const [filter, setFilter] = useState<ExerciseFilter>({
    query: '',
    category: 'all',
    scope: 'mine',
  });
  const shown = useMemo(
    () => filterExercises(exercises, owned, filter),
    [exercises, owned, filter],
  );

  const toggle = useCallback(
    (e: ExerciseView) => setSelected(db, selectionGroup(e, exercises), !e.selected),
    [exercises],
  );
  const open = useCallback(
    (e: ExerciseView) => router.push({ pathname: '/exercise/[id]', params: { id: e.id } }),
    [],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={shown}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => (
          <ExerciseRow exercise={item} nameOf={nameOf} onOpen={open} onToggle={toggle} />
        )}
        ListHeaderComponent={
          <ExercisesHeader filter={filter} onChange={setFilter} count={shown.length} />
        }
        ListEmptyComponent={
          <AppText tone="muted">
            {filter.scope === 'mine' && !filter.query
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
