import { Fragment, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Checkbox } from '@/components/checkbox';
import { ListRow } from '@/components/list-row';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import { equipmentQuery, setOwned, type EquipmentRow } from '@/db/equipment-repository';
import {
  ALWAYS_OWNED,
  EQUIPMENT,
  EQUIPMENT_BY_ID,
  EQUIPMENT_GROUP_LABELS,
  type EquipmentGroup,
} from '@/domain/equipment';
import { spacing } from '@/theme';

import { CustomEquipmentForm } from './custom-equipment-form';

type Group = EquipmentGroup | 'custom';
const ORDER: readonly Group[] = [
  'basics',
  'bench',
  'loadable',
  'fixed',
  'accessories',
  'cardio',
  'custom',
];
const locked = new Set<string>(ALWAYS_OWNED);

const groupOf = (row: EquipmentRow): Group => EQUIPMENT_BY_ID.get(row.id)?.group ?? 'custom';
const nameOf = (row: EquipmentRow) => EQUIPMENT_BY_ID.get(row.id)?.name ?? row.customName ?? row.id;
const catalogueOrder = new Map(EQUIPMENT.map((e, i) => [e.id as string, i]));

/** Tick the equipment you own, grouped; writes through to the database. */
export function EquipmentChecklist() {
  const [rows, setRows] = useState(() => equipmentQuery(db).all());
  const groups = useMemo(() => {
    const sorted = [...rows].sort(
      (a, b) => (catalogueOrder.get(a.id) ?? 999) - (catalogueOrder.get(b.id) ?? 999),
    );
    return ORDER.map((g) => ({ group: g, rows: sorted.filter((r) => groupOf(r) === g) })).filter(
      (g) => g.rows.length > 0,
    );
  }, [rows]);

  const toggle = (row: EquipmentRow) => {
    if (locked.has(row.id)) return;
    setOwned(db, row.id, !row.owned);
    setRows((all) => all.map((r) => (r.id === row.id ? { ...r, owned: !r.owned } : r)));
  };

  return (
    <View style={styles.list}>
      {groups.map(({ group, rows: items }) => (
        <Fragment key={group}>
          <SectionHeader title={EQUIPMENT_GROUP_LABELS[group]} />
          {items.map((row) => (
            <ListRow
              key={row.id}
              title={nameOf(row)}
              subtitle={locked.has(row.id) ? 'Always available' : undefined}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: row.owned || locked.has(row.id) }}
              left={<Checkbox checked={row.owned || locked.has(row.id)} />}
              onPress={() => toggle(row)}
            />
          ))}
        </Fragment>
      ))}
      <CustomEquipmentForm onAdded={() => setRows(equipmentQuery(db).all())} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs },
});
