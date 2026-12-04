import { useCallback, useMemo } from 'react';

import { EQUIPMENT_BY_ID } from '@/domain/equipment';

import { useEquipment } from './use-equipment';

/** Display name of any equipment id (built-in or custom), plus the owned set. */
export function useEquipmentNames() {
  const { rows, owned } = useEquipment();
  const custom = useMemo(() => new Map(rows.map((r) => [r.id, r.customName])), [rows]);
  const nameOf = useCallback(
    (id: string) => EQUIPMENT_BY_ID.get(id)?.name ?? custom.get(id) ?? id,
    [custom],
  );
  return { nameOf, owned };
}
