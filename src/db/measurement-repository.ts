/** Body measurements (F6), one row per entry. */
import { randomUUID } from 'expo-crypto';
import { asc, eq } from 'drizzle-orm';

import type { Database } from './client';
import { measurement } from './schema';

export type MeasurementRow = typeof measurement.$inferSelect;
export type MeasurementInput = Omit<MeasurementRow, 'id'>;

export const measurementsQuery = (db: Database) =>
  db.select().from(measurement).orderBy(asc(measurement.date));

/** Adds an entry, or replaces the one of the same day. */
export function saveMeasurement(db: Database, input: MeasurementInput): void {
  const existing = db.select().from(measurement).where(eq(measurement.date, input.date)).get();
  if (existing) db.update(measurement).set(input).where(eq(measurement.id, existing.id)).run();
  else
    db.insert(measurement)
      .values({ id: randomUUID(), ...input })
      .run();
}

export function deleteMeasurement(db: Database, id: string): void {
  db.delete(measurement).where(eq(measurement.id, id)).run();
}
