import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { TextField } from '@/components/text-field';
import type { MeasurementInput, MeasurementRow } from '@/db/measurement-repository';
import { spacing } from '@/theme';
import { parseDecimal } from '@/utils/format';

import { MEASURES, type MeasureKey } from './fields';

type Props = {
  date: string;
  existing: MeasurementRow | undefined;
  onSave: (m: MeasurementInput) => void;
};

const toText = (v: number | null | undefined) => (v === null || v === undefined ? '' : String(v));

/** Today's measurements in cm; empty fields are left out. Saving again replaces today's entry. */
export function EntryForm({ date, existing, onSave }: Props) {
  const [text, setText] = useState<Record<MeasureKey, string>>(
    () =>
      Object.fromEntries(MEASURES.map((m) => [m.key, toText(existing?.[m.key])])) as Record<
        MeasureKey,
        string
      >,
  );
  const values = Object.fromEntries(
    MEASURES.map((m) => {
      const v = parseDecimal(text[m.key]);
      return [m.key, v !== null && v > 0 && v < 300 ? v : null];
    }),
  ) as Record<MeasureKey, number | null>;
  const invalid = MEASURES.some((m) => text[m.key].trim() !== '' && values[m.key] === null);
  const empty = MEASURES.every((m) => values[m.key] === null);

  return (
    <Card style={styles.card}>
      <SectionHeader
        title={existing ? 'Today (saved)' : 'Today'}
        hint="In centimetres, measured the same way each time. Once a month is plenty."
      />
      <View style={styles.grid}>
        {MEASURES.map((m) => (
          <View key={m.key} style={styles.field}>
            <TextField
              label={m.label}
              value={text[m.key]}
              onChangeText={(t) => setText((all) => ({ ...all, [m.key]: t }))}
              keyboardType="decimal-pad"
              placeholder="cm"
              error={text[m.key].trim() !== '' && values[m.key] === null ? 'Not a size' : null}
            />
          </View>
        ))}
      </View>
      <Button
        label={existing ? 'Update today' : 'Save'}
        disabled={invalid || empty}
        onPress={() => onSave({ date, ...values })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  field: { flexBasis: '45%', flexGrow: 1 },
});
