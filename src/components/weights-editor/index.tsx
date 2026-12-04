import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import { db } from '@/db/client';
import {
  equipmentQuery,
  setEmptyKg,
  setFixedWeights,
  type EquipmentRow,
} from '@/db/equipment-repository';
import { EQUIPMENT_BY_ID } from '@/domain/equipment';
import { parseNumberList } from '@/utils/format';
import { spacing } from '@/theme';

import { PlatesEditor } from './plates-editor';

const groupOf = (r: EquipmentRow) => EQUIPMENT_BY_ID.get(r.id)?.group;
const nameOf = (r: EquipmentRow) => EQUIPMENT_BY_ID.get(r.id)?.name ?? r.customName ?? r.id;

/** Empty weights of owned bars / handles / kettlebells, fixed weight sets and the plates. */
export function WeightsEditor() {
  const [owned] = useState(() =>
    equipmentQuery(db)
      .all()
      .filter((r) => r.owned),
  );
  const loadable = owned.filter((r) => groupOf(r) === 'loadable');
  const fixed = owned.filter((r) => groupOf(r) === 'fixed');

  return (
    <View style={styles.list}>
      {loadable.length > 0 ? (
        <Card style={styles.card}>
          <SectionHeader
            title="Empty weights"
            hint="Defaults are typical values. To check: weigh yourself holding it on a bathroom scale, then without it."
          />
          {loadable.map((r) => (
            <EmptyWeight key={r.id} row={r} />
          ))}
        </Card>
      ) : null}
      {fixed.map((r) => (
        <Card key={r.id} style={styles.card}>
          <SectionHeader title={nameOf(r)} />
          <CommitField
            label="Weights you own (kg)"
            placeholder="e.g. 4, 6, 8, 12.5"
            initialText={(r.fixedWeightsKg ?? []).join(', ')}
            keyboardType="numbers-and-punctuation"
            parse={parseNumberList}
            onCommit={(weights) => setFixedWeights(db, r.id, weights)}
            errorMessage="Enter weights separated by commas, decimals with a dot."
          />
        </Card>
      ))}
      {loadable.length > 0 ? <PlatesEditor /> : null}
    </View>
  );
}

function EmptyWeight({ row }: { row: EquipmentRow }) {
  const [kg, setKg] = useState(row.emptyKg ?? 0);
  const change = (value: number) => {
    setKg(value);
    setEmptyKg(db, row.id, value);
  };
  return (
    <View>
      <Stepper label={nameOf(row)} value={kg} step={0.5} max={60} unit="kg" onChange={change} />
      {row.id === 'dumbbells_loadable' ? (
        <AppText variant="caption" tone="muted">
          Per handle.
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.lg },
  card: { gap: spacing.sm },
});
