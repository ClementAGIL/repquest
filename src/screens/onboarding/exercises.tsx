import { router } from 'expo-router';
import { useMemo } from 'react';
import { SectionList, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Checkbox } from '@/components/checkbox';
import { ListRow } from '@/components/list-row';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import { getLibraryInfo } from '@/db/catalog-repository';
import { CATEGORIES, CATEGORY_LABELS, type SelectionItem } from '@/domain/exercise-selection';
import type { Category } from '@/domain/types';
import { useExerciseSelection } from '@/hooks/use-exercise-selection';
import { spacing } from '@/theme';

import { OnboardingFrame } from './onboarding-frame';
import { stepHref } from './steps';

const missingText = (missing: Partial<Record<Category, number>>) =>
  Object.entries(missing)
    .map(([c, n]) => `${n} more in ${CATEGORY_LABELS[c as Category].toLowerCase()}`)
    .join(', ');

export function ExercisesStep() {
  const { items, selected, toggle, missing, save } = useExerciseSelection();
  const sections = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        title: CATEGORY_LABELS[c],
        data: items.filter((i) => i.category === c),
      })).filter((s) => s.data.length > 0),
    [items],
  );
  const incomplete = Object.keys(missing).length > 0;
  const library = getLibraryInfo(db);

  const next = () => {
    save();
    router.push(stepHref('reminders'));
  };

  return (
    <OnboardingFrame
      step="exercises"
      title="Your exercises"
      intro={[
        'Every exercise you can do with your equipment. The program only picks from the ticked ones.',
        library ? null : 'Using the starter library. Import the full library from Settings.',
      ]
        .filter(Boolean)
        .join(' ')}
      scroll={false}
      onNext={next}
      nextDisabled={incomplete}
      footer={
        incomplete ? (
          <AppText variant="caption" tone="accent">
            Pick {missingText(missing)}.
          </AppText>
        ) : null
      }
    >
      <SectionList
        style={styles.list}
        sections={sections}
        keyExtractor={(i) => i.key}
        renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
        renderItem={({ item }) => (
          <SelectionRow item={item} checked={selected.has(item.key)} onToggle={toggle} />
        )}
        extraData={selected}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.content}
      />
    </OnboardingFrame>
  );
}

type RowProps = { item: SelectionItem; checked: boolean; onToggle: (key: string) => void };

function SelectionRow({ item, checked, onToggle }: RowProps) {
  return (
    <ListRow
      title={item.label}
      subtitle={item.beginnerPick ? 'Suggested for beginners' : undefined}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      left={<Checkbox checked={checked} />}
      onPress={() => onToggle(item.key)}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, marginHorizontal: -spacing.lg },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xxs },
});
