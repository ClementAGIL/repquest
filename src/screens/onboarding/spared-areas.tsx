import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { SectionHeader } from '@/components/section-header';
import { spacing } from '@/theme';

const AREAS = ['Shoulders', 'Wrists', 'Lower back', 'Knees', 'Neck'] as const;

type Props = { value: readonly string[]; onChange: (areas: string[]) => void };

/** Body areas to go easy on: several or none. */
export function SparedAreas({ value, onChange }: Props) {
  const toggle = (area: string) =>
    onChange(value.includes(area) ? value.filter((a) => a !== area) : [...value, area]);
  return (
    <View style={styles.group}>
      <SectionHeader title="Areas to go easy on" hint="Optional." />
      <View style={styles.row}>
        {AREAS.map((area) => (
          <Chip
            key={area}
            label={area}
            selected={value.includes(area)}
            onPress={() => toggle(area)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
