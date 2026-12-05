/**
 * F8: the JSON backup format. Every table is validated with a schema generated from its Drizzle
 * definition, plus size caps, before anything is written.
 */
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

import {
  categorySchema,
  endModeSchema,
  equipmentIdSchema,
  implementSchema,
} from '@/catalog/library-schema';
import type { Feeling, Weekday } from '@/domain/types';

import {
  cardioLog,
  dayOverride,
  equipment,
  exercise,
  exerciseOverride,
  exerciseState,
  keyValue,
  measurement,
  plate,
  reminderProfile,
  session,
  sessionExercise,
  setLog,
  weekSchedule,
} from './schema';

export const BACKUP_FORMAT = 'repquest-backup';
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 30 * 1024 * 1024;

/** Settings-like values that travel with a backup (the rest is rebuilt on the phone). */
export const BACKED_UP_KEYS = [
  'settings',
  'profile',
  'onboarding_completed_at',
  'active_variants',
  'cardio_state',
  'xp_total',
] as const;

const rows = <T extends z.ZodType>(schema: T, max = 200_000) => z.array(schema).max(max);

/** User media live in the app's own storage only; other URIs are refused. */
const userMediaUri = z
  .string()
  .max(500)
  .regex(/^file:\/\/[^?#]*\/user-media\/[A-Za-z0-9._-]+$/)
  .refine((u) => !u.includes('..'))
  .nullable()
  .optional();
const webUrl = z
  .url({ protocol: /^https?$/ })
  .max(2000)
  .nullable()
  .optional();
const block = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal('finisher'),
]);
const feeling = z
  .int()
  .min(1)
  .max(5)
  .transform((v) => v as Feeling);

export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string().max(40),
  tables: z.object({
    /** Custom exercises only: library exercises come from the library on each phone. */
    exercise: rows(
      createInsertSchema(exercise).extend({
        source: z.literal('custom'),
        category: categorySchema,
        kind: z.enum(['reps', 'time']),
        requires: z.array(z.array(equipmentIdSchema).max(10)).max(5),
        implement: implementSchema.nullable().optional(),
        endMode: endModeSchema.optional(),
        mediaUri: z.null().optional(),
      }),
      2000,
    ),
    exerciseOverride: rows(
      createInsertSchema(exerciseOverride).extend({
        endMode: endModeSchema.nullable().optional(),
        imageUri: userMediaUri,
        videoUri: userMediaUri,
        videoUrl: webUrl,
      }),
      20_000,
    ),
    exerciseState: rows(createInsertSchema(exerciseState), 20_000),
    session: rows(
      createInsertSchema(session).extend({
        dayType: z.enum([
          'push',
          'pull',
          'legs',
          'isolation',
          'cardio',
          'circuit',
          'upper',
          'lower',
        ]),
      }),
    ),
    sessionExercise: rows(
      createInsertSchema(sessionExercise).extend({ block, feeling: feeling.nullable().optional() }),
    ),
    setLog: rows(
      createInsertSchema(setLog).extend({ side: z.enum(['L', 'R']).nullable().optional() }),
      2_000_000,
    ),
    cardioLog: rows(
      createInsertSchema(cardioLog).extend({
        machine: z.enum(['exercise_bike', 'treadmill', 'jump_rope', 'rower', 'elliptical']),
        mode: z.enum(['endurance', 'intervals']),
      }),
    ),
    measurement: rows(createInsertSchema(measurement), 10_000),
    reminderProfile: rows(createInsertSchema(reminderProfile), 50),
    weekSchedule: rows(
      createInsertSchema(weekSchedule).extend({
        weekday: z
          .int()
          .min(0)
          .max(6)
          .transform((d) => d as Weekday),
      }),
      7,
    ),
    dayOverride: rows(createInsertSchema(dayOverride), 10_000),
    equipment: rows(createInsertSchema(equipment), 500),
    plate: rows(createInsertSchema(plate), 100),
    keyValue: rows(
      createInsertSchema(keyValue).extend({ key: z.enum(BACKED_UP_KEYS) }),
      BACKED_UP_KEYS.length,
    ),
  }),
});

export type Backup = z.infer<typeof backupSchema>;
