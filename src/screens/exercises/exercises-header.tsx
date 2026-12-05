import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ChipGroup } from '@/components/chip-group';
import { Select } from '@/components/select';
import { TextField } from '@/components/text-field';
import { withCategory, type ExerciseFilter } from '@/domain/exercise-filter';
import { CATEGORIES, CATEGORY_LABELS } from '@/domain/exercise-selection';
import { MUSCLE_LABELS, muscleGroupsFor } from '@/domain/muscles';
import type { Category } from '@/domain/types';
import { spacing } from '@/theme';

const SCOPES = [
  { value: 'mine', label: 'My list' },
  { value: 'available', label: 'Available' },
] as const;

const MEDIA_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'image', label: 'With image' },
  { value: 'video', label: 'With video' },
  { value: 'both', label: 'Image + video' },
] as const;

const muscleOptions = (category: Category | 'all') => [
  { value: 'all' as const, label: 'All' },
  ...muscleGroupsFor(category).map((m) => ({ value: m, label: MUSCLE_LABELS[m] })),
];

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All' },
  ...CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
] as const;

type Props = { filter: ExerciseFilter; onChange: (f: ExerciseFilter) => void; count: number };

export function ExercisesHeader({ filter, onChange, count }: Props) {
  const set = (patch: Partial<ExerciseFilter>) => onChange({ ...filter, ...patch });
  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <AppText variant="title" accessibilityRole="header" style={styles.title}>
          Exercises
        </AppText>
        <Button label="New" variant="secondary" onPress={() => router.push('/exercise/new')} />
      </View>
      <TextField
        label="Search"
        placeholder="Name or muscle"
        value={filter.query}
        onChangeText={(query) => set({ query })}
        returnKeyType="search"
        autoCorrect={false}
      />
      <ChipGroup options={SCOPES} value={filter.scope} onChange={(scope) => set({ scope })} />
      <View style={styles.selects}>
        <Select
          label="Body part"
          options={CATEGORY_OPTIONS}
          value={filter.category}
          onChange={(category) => onChange(withCategory(filter, category))}
        />
        <Select
          label="Muscle"
          options={muscleOptions(filter.category)}
          value={filter.muscle}
          onChange={(muscle) => set({ muscle })}
        />
      </View>
      <View style={styles.selects}>
        <Select
          label="Media"
          options={MEDIA_OPTIONS}
          value={filter.media}
          onChange={(media) => set({ media })}
        />
      </View>
      <AppText variant="caption" tone="muted">
        {count} exercise{count === 1 ? '' : 's'}. Tick to add to your list.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md, marginBottom: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
  selects: { flexDirection: 'row', gap: spacing.sm },
});
