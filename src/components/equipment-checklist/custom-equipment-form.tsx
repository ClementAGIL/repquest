import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { db } from '@/db/client';
import { addCustomEquipment } from '@/db/equipment-repository';
import { spacing } from '@/theme';

/** Adds owned equipment missing from the catalogue (usable by custom exercises). */
export function CustomEquipmentForm({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState('');
  const add = () => {
    if (!name.trim()) return;
    addCustomEquipment(db, name, false);
    setName('');
    onAdded();
  };
  return (
    <View style={styles.row}>
      <View style={styles.field}>
        <TextField
          label="Something else?"
          placeholder="e.g. Parallettes"
          value={name}
          onChangeText={setName}
          maxLength={60}
          onSubmitEditing={add}
          returnKeyType="done"
        />
      </View>
      <Button label="Add" variant="secondary" onPress={add} disabled={!name.trim()} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginTop: spacing.md },
  field: { flex: 1 },
});
