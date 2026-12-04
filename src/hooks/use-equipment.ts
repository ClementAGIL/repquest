import { useLiveQuery } from '@/hooks/use-live-query';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { equipmentQuery, ownedEquipmentIds, platesQuery } from '@/db/equipment-repository';

/** Equipment rows, the set of owned ids and the plate inventory, live. */
export function useEquipment() {
  const { data: rows } = useLiveQuery(equipmentQuery(db));
  const { data: plates } = useLiveQuery(platesQuery(db));
  const owned = useMemo(() => ownedEquipmentIds(rows), [rows]);
  return { rows, owned, plates };
}
