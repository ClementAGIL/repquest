import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Chip } from '@/components/chip';
import { ChipGroup } from '@/components/chip-group';
import type { CustomExerciseDraft } from '@/domain/custom-exercise';
import type { EquipmentId, Implement } from '@/domain/types';
import { useEquipmentNames } from '@/hooks/use-equipment-names';
import { spacing } from '@/theme';

const LOADS = [
  { value: 'none', label: 'No load' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'ez_bar', label: 'EZ bar' },
  { value: 'dumbbell_pair', label: 'Two dumbbells' },
  { value: 'dumbbell_single', label: 'One dumbbell' },
  { value: 'kettlebell', label: 'Kettlebell' },
] as const satisfies readonly { value: Implement | 'none'; label: string }[];

type Props = {
  draft: CustomExerciseDraft;
  onChange: (patch: Partial<CustomExerciseDraft>) => void;
};

/** Owned equipment as chips, and what carries the load (for the plate calculator). */
export function EquipmentPicker({ draft, onChange }: Props) {
  const { nameOf, owned } = useEquipmentNames();
  const ids = [...owned].filter((id) => id !== 'bodyweight');
  const toggle = (id: EquipmentId) =>
    onChange({
      equipment: draft.equipment.includes(id)
        ? draft.equipment.filter((e) => e !== id)
        : [...draft.equipment, id],
    });

  return (
    <>
      <View style={styles.row}>
        {ids.map((id) => (
          <Chip
            key={id}
            label={nameOf(id)}
            selected={draft.equipment.includes(id)}
            onPress={() => toggle(id)}
          />
        ))}
      </View>
      <AppText variant="label" tone="muted">
        Load
      </AppText>
      <ChipGroup
        options={LOADS}
        value={draft.implement ?? 'none'}
        onChange={(v) => onChange({ implement: v === 'none' ? null : v })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
