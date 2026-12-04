/**
 * Format of an exercise library folder `repquest-library-<version>/`:
 *   manifest.json   LibraryManifest
 *   exercises.json  LibraryExercisesFile
 *   media/          animations referenced by exercises (GIF or animated WebP)
 *
 * Shared by the app (import) and the local library builder script. The folder is untrusted
 * input: everything is validated strictly (sizes, counts, ids, media paths).
 */
import { z } from 'zod';

import { BUILT_IN_EQUIPMENT_IDS } from '@/domain/types';

export const LIBRARY_FORMAT_VERSION = 1;
export const MAX_EXERCISES = 5000;
export const MAX_MEDIA_BYTES = 5 * 1024 * 1024;

const id = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/);
const text = (max: number) => z.string().trim().min(1).max(max);
/** Only `media/<name>.<gif|webp>`: no sub-folders, no `..`, no absolute paths. */
export const mediaPath = z.string().regex(/^media\/[A-Za-z0-9_-]{1,64}\.(gif|webp)$/);

export const equipmentIdSchema = z.union([
  z.enum(BUILT_IN_EQUIPMENT_IDS),
  z.templateLiteral(['custom_', z.string().regex(/^[a-z0-9_]{1,40}$/)]),
]);

export const categorySchema = z.enum(['upper', 'lower', 'core', 'cardio']);
export const implementSchema = z.enum([
  'barbell',
  'ez_bar',
  'dumbbell_pair',
  'dumbbell_single',
  'kettlebell',
]);
export const endModeSchema = z.enum(['manual', 'tempo']);

export const libraryExerciseSchema = z
  .strictObject({
    id,
    name: text(120),
    category: categorySchema,
    requires: z.array(z.array(equipmentIdSchema).max(10)).max(5),
    kind: z.enum(['reps', 'time']),
    repMin: z.int().min(1).max(100).nullable(),
    repMax: z.int().min(1).max(100).nullable(),
    secondsMin: z.int().min(5).max(3600).nullable(),
    secondsMax: z.int().min(5).max(3600).nullable(),
    perSide: z.boolean(),
    implement: implementSchema.nullable(),
    compound: z.boolean(),
    endMode: endModeSchema,
    tempoSecPerRep: z.number().min(1).max(10).nullable(),
    variantChain: id.nullable(),
    variantOrder: z.int().min(0).max(100).nullable(),
    cue: z.string().max(300),
    instructions: z.array(text(600)).max(20),
    muscles: z.array(text(60)).max(12),
    media: mediaPath.nullable(),
    beginnerPick: z.boolean(),
  })
  .refine(
    (e) =>
      e.kind === 'reps' ? e.repMin !== null && e.repMax !== null && e.repMin <= e.repMax : true,
    {
      message: 'reps exercises need repMin ≤ repMax',
    },
  )
  .refine(
    (e) =>
      e.kind === 'time'
        ? e.secondsMin !== null && e.secondsMax !== null && e.secondsMin <= e.secondsMax
        : true,
    { message: 'timed exercises need secondsMin ≤ secondsMax' },
  );

export type LibraryExercise = z.infer<typeof libraryExerciseSchema>;

/** Animation and steps for one of the app's built-in starter exercises (they ship without). */
export const starterGuideSchema = z.strictObject({
  media: mediaPath.nullable(),
  instructions: z.array(text(600)).max(20),
});

export type StarterGuide = z.infer<typeof starterGuideSchema>;

export const libraryExercisesFileSchema = z.strictObject({
  formatVersion: z.literal(LIBRARY_FORMAT_VERSION),
  exercises: z
    .array(libraryExerciseSchema)
    .max(MAX_EXERCISES)
    .refine((list) => new Set(list.map((e) => e.id)).size === list.length, {
      message: 'duplicate exercise ids',
    }),
  /** Keyed by starter exercise id; optional (older libraries have none). */
  starterGuides: z
    .record(id, starterGuideSchema)
    .refine((guides) => Object.keys(guides).length <= 500, { message: 'too many starter guides' })
    .optional(),
});

export const libraryManifestSchema = z.strictObject({
  formatVersion: z.int().min(1),
  libraryVersion: z.string().regex(/^[A-Za-z0-9._-]{1,40}$/),
  createdAt: z.iso.datetime({ offset: true }),
  source: z.strictObject({
    name: text(120),
    url: z.url({ protocol: /^https$/ }),
    commit: z.string().regex(/^[0-9a-f]{7,40}$/),
  }),
  /** Credit to show under every animation and in About. */
  attribution: text(200),
  exerciseCount: z.int().min(0).max(MAX_EXERCISES),
  media: z
    .array(z.strictObject({ path: mediaPath, bytes: z.int().min(1).max(MAX_MEDIA_BYTES) }))
    .max(MAX_EXERCISES),
});

export type LibraryManifest = z.infer<typeof libraryManifestSchema>;
export type LibraryExercisesFile = z.infer<typeof libraryExercisesFileSchema>;
