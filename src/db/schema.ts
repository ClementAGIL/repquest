/**
 * SQLite schema (Drizzle). After any change run `npm run db:generate` to create a migration.
 * Conventions: timestamps are epoch milliseconds (integer), calendar days are local `YYYY-MM-DD`.
 */
import { index, integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type {
  Block,
  CardioMachine,
  CardioMode,
  Category,
  DayType,
  EquipmentRequirement,
  ExerciseKind,
  ExerciseSource,
  Feeling,
  Implement,
  SetEndMode,
  Side,
  TimeOfDay,
  Weekday,
} from '@/domain/types';

/** Equipment the user owns, including custom equipment. Built-in definitions live in code. */
export const equipment = sqliteTable('equipment', {
  id: text('id').primaryKey(),
  /** Only set for custom equipment; built-in names come from code. */
  customName: text('custom_name'),
  loadable: integer('loadable', { mode: 'boolean' }).notNull().default(false),
  owned: integer('owned', { mode: 'boolean' }).notNull().default(false),
  /** Empty weight of a loadable implement (bar, handle, kettlebell), kg. */
  emptyKg: real('empty_kg'),
  /** Weights owned for fixed implements (fixed dumbbells / kettlebells), kg. */
  fixedWeightsKg: text('fixed_weights_kg', { mode: 'json' }).$type<number[]>(),
});

/** Exercise definitions: starter catalogue, imported library and custom exercises. */
export const exercise = sqliteTable(
  'exercise',
  {
    id: text('id').primaryKey(),
    source: text('source').$type<ExerciseSource>().notNull(),
    libraryVersion: text('library_version'),
    name: text('name').notNull(),
    category: text('category').$type<Category>().notNull(),
    requires: text('requires', { mode: 'json' }).$type<EquipmentRequirement>().notNull(),
    kind: text('kind').$type<ExerciseKind>().notNull(),
    repMin: integer('rep_min'),
    repMax: integer('rep_max'),
    secondsMin: integer('seconds_min'),
    secondsMax: integer('seconds_max'),
    perSide: integer('per_side', { mode: 'boolean' }).notNull().default(false),
    implement: text('implement').$type<Implement>(),
    compound: integer('compound', { mode: 'boolean' }).notNull().default(false),
    endMode: text('end_mode').$type<SetEndMode>().notNull().default('manual'),
    tempoSecPerRep: real('tempo_sec_per_rep'),
    /** Bodyweight progression chain: exercises sharing a chain, ordered by `variantOrder`. */
    variantChain: text('variant_chain'),
    variantOrder: integer('variant_order'),
    cue: text('cue').notNull().default(''),
    instructions: text('instructions', { mode: 'json' }).$type<string[]>(),
    muscles: text('muscles', { mode: 'json' }).$type<string[]>(),
    /** Local `file://` URI of the library animation (imported media only). */
    mediaUri: text('media_uri'),
    beginnerPick: integer('beginner_pick', { mode: 'boolean' }).notNull().default(false),
    /** Kept when a re-import no longer contains it but it has history. */
    orphaned: integer('orphaned', { mode: 'boolean' }).notNull().default(false),
  },
  (t) => [index('exercise_category_idx').on(t.category)],
);

/** User data and edits layered over an exercise; survives library re-imports. */
export const exerciseOverride = sqliteTable('exercise_override', {
  exerciseId: text('exercise_id').primaryKey(),
  selected: integer('selected', { mode: 'boolean' }).notNull().default(false),
  favorite: integer('favorite', { mode: 'boolean' }).notNull().default(false),
  name: text('name'),
  cue: text('cue'),
  repMin: integer('rep_min'),
  repMax: integer('rep_max'),
  endMode: text('end_mode').$type<SetEndMode>(),
  tempoSecPerRep: real('tempo_sec_per_rep'),
  imageUri: text('image_uri'),
  videoUri: text('video_uri'),
  videoUrl: text('video_url'),
});

/** Progression state per exercise. */
export const exerciseState = sqliteTable('exercise_state', {
  exerciseId: text('exercise_id').primaryKey(),
  e1rmKg: real('e1rm_kg'),
  workingKg: real('working_kg'),
  targetReps: integer('target_reps'),
  targetSeconds: integer('target_seconds'),
  failStreak: integer('fail_streak').notNull().default(0),
  lastDoneDate: text('last_done_date'),
  calibratedAt: integer('calibrated_at'),
});

export const session = sqliteTable(
  'session',
  {
    id: text('id').primaryKey(),
    /** Local day the session STARTED on (a session crossing midnight counts for its start day). */
    date: text('date').notNull(),
    dayType: text('day_type').$type<DayType>().notNull(),
    startedAt: integer('started_at').notNull(),
    finishedAt: integer('finished_at'),
    effectiveSeconds: integer('effective_seconds').notNull().default(0),
    validated: integer('validated', { mode: 'boolean' }).notNull().default(false),
    minimal: integer('minimal', { mode: 'boolean' }).notNull().default(false),
    bonus: integer('bonus', { mode: 'boolean' }).notNull().default(false),
    /** Bumped on every edit; used for idempotent Health Connect sync. */
    version: integer('version').notNull().default(1),
    hcSyncedVersion: integer('hc_synced_version'),
  },
  (t) => [index('session_date_idx').on(t.date)],
);

export const sessionExercise = sqliteTable(
  'session_exercise',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => session.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id').notNull(),
    order: integer('order').notNull(),
    block: text('block', { mode: 'json' }).$type<Block>().notNull(),
    feeling: integer('feeling').$type<Feeling>(),
    isCalibration: integer('is_calibration', { mode: 'boolean' }).notNull().default(false),
  },
  (t) => [
    index('session_exercise_session_idx').on(t.sessionId),
    index('session_exercise_exercise_idx').on(t.exerciseId),
  ],
);

export const setLog = sqliteTable(
  'set_log',
  {
    id: text('id').primaryKey(),
    sessionExerciseId: text('session_exercise_id')
      .notNull()
      .references(() => sessionExercise.id, { onDelete: 'cascade' }),
    index: integer('index').notNull(),
    side: text('side').$type<Side>(),
    plannedReps: integer('planned_reps'),
    plannedKg: real('planned_kg'),
    plannedSeconds: integer('planned_seconds'),
    doneReps: integer('done_reps'),
    doneKg: real('done_kg'),
    doneSeconds: integer('done_seconds'),
    repsInReserve: integer('reps_in_reserve'),
    done: integer('done', { mode: 'boolean' }).notNull().default(false),
    doneAt: integer('done_at'),
  },
  (t) => [index('set_log_session_exercise_idx').on(t.sessionExerciseId)],
);

export const cardioLog = sqliteTable('cardio_log', {
  sessionExerciseId: text('session_exercise_id')
    .primaryKey()
    .references(() => sessionExercise.id, { onDelete: 'cascade' }),
  machine: text('machine').$type<CardioMachine>().notNull(),
  minutes: real('minutes').notNull(),
  mode: text('mode').$type<CardioMode>().notNull(),
  workSec: integer('work_sec'),
  restSec: integer('rest_sec'),
  rounds: integer('rounds'),
  speedKmh: real('speed_kmh'),
  inclinePct: real('incline_pct'),
  resistance: real('resistance'),
  distanceKm: real('distance_km'),
});

export const measurement = sqliteTable('measurement', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  waistCm: real('waist_cm'),
  hipsCm: real('hips_cm'),
  chestCm: real('chest_cm'),
  armCm: real('arm_cm'),
  thighCm: real('thigh_cm'),
});

export const reminderProfile = sqliteTable('reminder_profile', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  times: text('times', { mode: 'json' }).$type<TimeOfDay[]>().notNull(),
});

export const weekSchedule = sqliteTable('week_schedule', {
  weekday: integer('weekday').$type<Weekday>().primaryKey(),
  profileId: text('profile_id')
    .notNull()
    .references(() => reminderProfile.id),
  sessionTime: text('session_time'),
});

/** One-day change of reminder times and/or the time committed to the evening before. */
export const dayOverride = sqliteTable('day_override', {
  date: text('date').primaryKey(),
  times: text('times', { mode: 'json' }).$type<TimeOfDay[]>(),
  committedTime: text('committed_time'),
});

/** Plate inventory: weight (kg) → count. */
export const plate = sqliteTable(
  'plate',
  {
    kg: real('kg').notNull(),
    count: integer('count').notNull(),
  },
  (t) => [primaryKey({ columns: [t.kg] })],
);

export const achievement = sqliteTable('achievement', {
  id: text('id').primaryKey(),
  unlockedAt: integer('unlocked_at').notNull(),
});

/** Small key/value store for settings and app state (values are JSON). */
export const keyValue = sqliteTable('key_value', {
  key: text('key').primaryKey(),
  value: text('value', { mode: 'json' }).notNull(),
});
