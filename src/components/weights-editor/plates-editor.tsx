import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import { TextField } from '@/components/text-field';
import { db } from '@/db/client';
import { platesQuery, savePlates } from '@/db/equipment-repository';
import { formatKg, parseDecimal } from '@/utils/format';
import { spacing } from '@/theme';

type Plate = { kg: number; count: number };

/** Plate inventory: count per weight, shared by every loadable implement. */
export function PlatesEditor() {
  const [plates, setPlates] = useState<Plate[]>(() => platesQuery(db).all());
  const [newKg, setNewKg] = useState('');
  const total = plates.reduce((sum, p) => sum + p.kg * p.count, 0);

  const save = (next: Plate[]) => {
    const sorted = [...next].sort((a, b) => b.kg - a.kg);
    setPlates(sorted);
    savePlates(db, sorted);
  };
  const setCount = (kg: number, count: number) =>
    save(plates.map((p) => (p.kg === kg ? { ...p, count } : p)));
  const addKg = parseDecimal(newKg);
  const canAdd = addKg !== null && addKg > 0 && addKg <= 50 && !plates.some((p) => p.kg === addKg);
  const add = () => {
    if (!canAdd) return;
    save([...plates, { kg: addKg, count: 2 }]);
    setNewKg('');
  };

  return (
    <Card style={styles.card}>
      <SectionHeader
        title="Plates"
        hint={`Total ${formatKg(total)}. Set a count to 0 to remove.`}
      />
      {plates.length === 0 ? <AppText tone="muted">No plates yet.</AppText> : null}
      {plates.map((p) => (
        <Stepper
          key={p.kg}
          label={formatKg(p.kg)}
          value={p.count}
          max={40}
          onChange={(count) => setCount(p.kg, count)}
        />
      ))}
      <View style={styles.add}>
        <View style={styles.field}>
          <TextField
            label="Another plate weight (kg)"
            placeholder="e.g. 2.5"
            value={newKg}
            onChangeText={setNewKg}
            keyboardType="decimal-pad"
            onSubmitEditing={add}
          />
        </View>
        <Button label="Add" variant="secondary" onPress={add} disabled={!canAdd} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  add: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  field: { flex: 1 },
});
