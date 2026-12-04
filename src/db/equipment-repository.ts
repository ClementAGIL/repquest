import { eq } from 'drizzle-orm';

import {
  ALWAYS_OWNED,
  DEFAULT_OWNED,
  DEFAULT_PLATES,
  EQUIPMENT,
  IMPLEMENT_EQUIPMENT,
} from '@/domain/equipment';
import type { PlateInventory } from '@/domain/plates';
import type { EquipmentId, Implement } from '@/domain/types';
import { slugify } from '@/utils/slugify';

import type { Database } from './client';
import { equipment, plate } from './schema';

export type EquipmentRow = typeof equipment.$inferSelect;

/** Creates the built-in equipment rows and plate inventory on first use (spec defaults). */
export function ensureEquipmentDefaults(db: Database): void {
  if (db.select({ id: equipment.id }).from(equipment).limit(1).all().length > 0) return;
  db.transaction((tx) => {
    tx.insert(equipment)
      .values(
        EQUIPMENT.map((e) => ({
          id: e.id,
          loadable: e.loadable,
          owned: DEFAULT_OWNED.includes(e.id),
          emptyKg: e.defaultEmptyKg,
        })),
      )
      .run();
    tx.delete(plate).run();
    tx.insert(plate)
      .values([...DEFAULT_PLATES])
      .run();
  });
}

export const equipmentQuery = (db: Database) => db.select().from(equipment);
export const platesQuery = (db: Database) => db.select().from(plate).orderBy(plate.kg);

/** Empty weight of the bar / dumbbell handle used by each implement (0 when unknown). */
export function emptyKgLookup(db: Database): (implement: Implement) => number {
  const rows = new Map(
    equipmentQuery(db)
      .all()
      .map((r) => [r.id, r.emptyKg]),
  );
  return (implement) => rows.get(IMPLEMENT_EQUIPMENT[implement]) ?? 0;
}

export function ownedEquipmentIds(rows: readonly EquipmentRow[]): Set<EquipmentId> {
  const ids = rows.filter((r) => r.owned).map((r) => r.id as EquipmentId);
  return new Set<EquipmentId>([...ALWAYS_OWNED, ...ids]);
}

export function setOwned(db: Database, id: string, owned: boolean): void {
  if (!owned && (ALWAYS_OWNED as readonly string[]).includes(id)) return;
  db.update(equipment).set({ owned }).where(eq(equipment.id, id)).run();
}

export function setEmptyKg(db: Database, id: string, kg: number | null): void {
  db.update(equipment).set({ emptyKg: kg }).where(eq(equipment.id, id)).run();
}

export function setFixedWeights(db: Database, id: string, weightsKg: number[]): void {
  const sorted = [...new Set(weightsKg.filter((w) => w > 0))].sort((a, b) => a - b);
  db.update(equipment).set({ fixedWeightsKg: sorted }).where(eq(equipment.id, id)).run();
}

/** Adds owned custom equipment; returns its id (`custom_<slug>`, made unique). */
export function addCustomEquipment(db: Database, name: string, loadable: boolean): string {
  const base = `custom_${slugify(name, '_').slice(0, 30) || 'item'}`;
  const taken = new Set(
    db
      .select({ id: equipment.id })
      .from(equipment)
      .all()
      .map((r) => r.id),
  );
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}_${n}`;
  db.insert(equipment)
    .values({ id, customName: name.trim().slice(0, 60), loadable, owned: true })
    .run();
  return id;
}

/** Replaces the whole plate inventory (entries with a count of 0 are dropped). */
export function savePlates(db: Database, inventory: PlateInventory): void {
  const rows = inventory.filter((p) => p.kg > 0 && p.count > 0);
  db.transaction((tx) => {
    tx.delete(plate).run();
    if (rows.length > 0)
      tx.insert(plate)
        .values([...rows])
        .run();
  });
}
