CREATE TABLE `achievement` (
	`id` text PRIMARY KEY NOT NULL,
	`unlocked_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cardio_log` (
	`session_exercise_id` text PRIMARY KEY NOT NULL,
	`machine` text NOT NULL,
	`minutes` real NOT NULL,
	`mode` text NOT NULL,
	`work_sec` integer,
	`rest_sec` integer,
	`rounds` integer,
	`speed_kmh` real,
	`incline_pct` real,
	`resistance` real,
	`distance_km` real,
	FOREIGN KEY (`session_exercise_id`) REFERENCES `session_exercise`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `day_override` (
	`date` text PRIMARY KEY NOT NULL,
	`times` text,
	`committed_time` text
);
--> statement-breakpoint
CREATE TABLE `equipment` (
	`id` text PRIMARY KEY NOT NULL,
	`custom_name` text,
	`loadable` integer DEFAULT false NOT NULL,
	`owned` integer DEFAULT false NOT NULL,
	`empty_kg` real,
	`fixed_weights_kg` text
);
--> statement-breakpoint
CREATE TABLE `exercise` (
	`id` text PRIMARY KEY NOT NULL,
	`source` text NOT NULL,
	`library_version` text,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`requires` text NOT NULL,
	`kind` text NOT NULL,
	`rep_min` integer,
	`rep_max` integer,
	`seconds_min` integer,
	`seconds_max` integer,
	`per_side` integer DEFAULT false NOT NULL,
	`implement` text,
	`compound` integer DEFAULT false NOT NULL,
	`end_mode` text DEFAULT 'manual' NOT NULL,
	`tempo_sec_per_rep` real,
	`variant_chain` text,
	`variant_order` integer,
	`cue` text DEFAULT '' NOT NULL,
	`instructions` text,
	`muscles` text,
	`media_uri` text,
	`beginner_pick` integer DEFAULT false NOT NULL,
	`orphaned` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `exercise_category_idx` ON `exercise` (`category`);--> statement-breakpoint
CREATE TABLE `exercise_override` (
	`exercise_id` text PRIMARY KEY NOT NULL,
	`selected` integer DEFAULT false NOT NULL,
	`favorite` integer DEFAULT false NOT NULL,
	`name` text,
	`cue` text,
	`rep_min` integer,
	`rep_max` integer,
	`end_mode` text,
	`tempo_sec_per_rep` real,
	`image_uri` text,
	`video_uri` text,
	`video_url` text
);
--> statement-breakpoint
CREATE TABLE `exercise_state` (
	`exercise_id` text PRIMARY KEY NOT NULL,
	`e1rm_kg` real,
	`working_kg` real,
	`target_reps` integer,
	`target_seconds` integer,
	`fail_streak` integer DEFAULT 0 NOT NULL,
	`last_done_date` text,
	`calibrated_at` integer
);
--> statement-breakpoint
CREATE TABLE `key_value` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `measurement` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`waist_cm` real,
	`hips_cm` real,
	`chest_cm` real,
	`arm_cm` real,
	`thigh_cm` real
);
--> statement-breakpoint
CREATE TABLE `plate` (
	`kg` real PRIMARY KEY NOT NULL,
	`count` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reminder_profile` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`times` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`day_type` text NOT NULL,
	`started_at` integer NOT NULL,
	`finished_at` integer,
	`effective_seconds` integer DEFAULT 0 NOT NULL,
	`validated` integer DEFAULT false NOT NULL,
	`minimal` integer DEFAULT false NOT NULL,
	`bonus` integer DEFAULT false NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`hc_synced_version` integer
);
--> statement-breakpoint
CREATE INDEX `session_date_idx` ON `session` (`date`);--> statement-breakpoint
CREATE TABLE `session_exercise` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`order` integer NOT NULL,
	`block` text NOT NULL,
	`feeling` integer,
	`is_calibration` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `session`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `session_exercise_session_idx` ON `session_exercise` (`session_id`);--> statement-breakpoint
CREATE INDEX `session_exercise_exercise_idx` ON `session_exercise` (`exercise_id`);--> statement-breakpoint
CREATE TABLE `set_log` (
	`id` text PRIMARY KEY NOT NULL,
	`session_exercise_id` text NOT NULL,
	`index` integer NOT NULL,
	`side` text,
	`planned_reps` integer,
	`planned_kg` real,
	`planned_seconds` integer,
	`done_reps` integer,
	`done_kg` real,
	`done_seconds` integer,
	`reps_in_reserve` integer,
	`done` integer DEFAULT false NOT NULL,
	`done_at` integer,
	FOREIGN KEY (`session_exercise_id`) REFERENCES `session_exercise`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `set_log_session_exercise_idx` ON `set_log` (`session_exercise_id`);--> statement-breakpoint
CREATE TABLE `week_schedule` (
	`weekday` integer PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`session_time` text,
	FOREIGN KEY (`profile_id`) REFERENCES `reminder_profile`(`id`) ON UPDATE no action ON DELETE no action
);
