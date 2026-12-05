# RepQuest: instructions for Claude Code

RepQuest ("for a better you") is a personal Android app that gets the user training at home every
day: **5 minutes validates the day**, the planned session is 10–15 min in blocks, and progression is
automatic. Dark theme only. The whole app is in **English** (UI, code, identifiers, routes).

## Source documents (local only)

`docs/` is git-ignored and never committed. When present it holds:

- `docs/SPEC.md`: full product spec (written in French; translate any text to English when implementing).
- `docs/SPLASH-SPEC.md`, `docs/repquest-splash-prototype.html`: animated splash, reproduce exactly.
- `docs/icon-pack/`: icon SVG sources and PNG exports.

The decisions below **override the spec** where they differ.

## Decisions taken with the user (2026-12-04)

- Newest stable Expo SDK (58 at project start), dev build installed on the phone, no store.
- English everywhere. Routes: `(tabs)/index` (Today), `progress`, `exercises`, `settings`, `workout`
  (full-screen modal), `onboarding/*`. Deep links: `repquest://` and `repquest://workout?quick=1`.
- Equipment IDs: `BUILT_IN_EQUIPMENT_IDS` in `src/domain/types.ts` (+ custom ids `custom_*`).
  Sides are `'L' | 'R'`.
- Spec open questions: calibration test set (no known loads); cardio speed/distance/resistance
  optional; exercises for not-owned equipment present but hidden until unlocked; Sunday-evening
  weekly review **yes**. Push-up / squat counts are asked in onboarding.
- Native splash: background `#16181D` only, no image; the animated splash takes over.
- Splash (2026-12-05): the SHORT timeline was re-cut for smoothness (≤ 2.2× speed, jumps only
  between identical pictures, 2.52 s); `splashFrame` and the full timeline stay as in the spec.
- Data: expo-sqlite + Drizzle ORM with generated migrations; Zustand for UI/session state.
- **Exercise library licensing**: the repo and the APK contain no third-party data or media. The app
  ships only our own starter library (~40 exercises). The full library is produced by a local script
  in git-ignored `tools/` (downloads the source repo at a pinned commit, no checksum step, transforms
  to our format, writes a `repquest-library-<version>/` folder) and is imported in the app via
  **Settings › Exercise library › Import** (Android folder picker). Never add code that downloads
  third-party media from inside the app, and never commit generated library data.
- Health Connect (write-only sessions) is delivery step 7.
- **Reminders use one-shot dated notifications, not weekly repeating triggers** (a weekly trigger
  cannot skip a validated day). `src/domain/reminder-plan.ts` plans a 42-day rolling window
  (15 days personalised: texts with numbers, follow-ups, prep, evening commitment); the service
  cancels and reschedules everything on each open, foreground, workout end and schedule change.
- Cardio: once 20 min of endurance are held, cardio days alternate intervals / endurance.
- **Rotation (2026-12-05, overrides the spec's upper → circuit → lower → cardio and 10–15 min)**:
  push → legs + core → cardio → pull → isolation → cardio → isolation, advancing on validated
  full days. Triceps go with push, biceps and rear shoulders with pull (`splitOf` in
  `muscles.ts`, from the target muscle = the first one). Push always has chest + triceps, pull
  back + biceps (`REQUIRED` in `program-days.ts`). At least 3 exercises (4 from 25 min);
  isolation days take 4 single-joint exercises, 2 per muscle group, rested groups first (not
  trained today or yesterday). Default planned session 20 min. The circuit stays as an opt-in
  "Weekly circuit" setting that replaces the second cardio day. Single-joint test sets start at
  4 kg instead of 10 kg.
- XP: 10 per effective minute + 50 per validated full day + 5 × streak (capped at 30 days);
  level L at 75·(L−1)·L XP.
- Android build needs Windows long paths enabled + CMake ≥ 3.31 (ninja with long-path support):
  react-native-gesture-handler (required by expo-router) has object paths > 260 characters.
  This machine uses the SDK's CMake 4.1.2: `android/local.properties` must contain
  `cmake.dir=<sdk>/cmake/4.1.2` (rewrite it after every `expo prebuild`, which recreates `android/`).

## Delivery plan

1. Foundation: Expo project, expo-router (tabs + modal), SQLite + Drizzle, Zustand, Jest, theme. ✅
2. Domain (pure logic + Jest tests): plates, calibration, program in blocks, progression, cardio,
   streak, XP, reminder computation, workout state machine, splash frame function + golden test.
   Then the library schema (Zod), starter library, the in-app import and the local builder. ✅
3. Onboarding + exercise library screens (editable cards: text, image, video). ✅
4. Guided workout + Today screen + animated splash. ✅ The rest-end notification when the app is
   in the background moves to step 5.
5. Notifications (one-shot rolling plan, personalised texts, follow-ups, commitment, Reminder health). ✅
   Action buttons still to confirm on the phone.
6. Progress + Settings (heatmap, stats, history, measurements, XP/badges, JSON export/import). ✅
7. Health Connect (write-only).

Each step must be testable on the phone before starting the next one.

## Commands

```bash
npm start                 # Metro for the dev build
npm run android           # build + install the dev build (phone over USB, `adb devices`)
npm run check             # typecheck + lint + prettier + tests (run before EVERY commit)
npm test                  # Jest
npm run db:generate       # create a Drizzle migration after editing src/db/schema.ts
npx expo install <pkg>    # always use this (not npm install) for Expo / RN packages
```

Expo APIs change every SDK: read the versioned docs (`https://docs.expo.dev/versions/v58.0.0/`)
before using an Expo API, never rely on memory.

## Architecture

```
src/app/          expo-router routes ONLY; each route renders a screen from src/screens
src/screens/      screen bodies; a screen with private parts becomes a folder (index.tsx + parts)
src/components/   reusable UI (AppText, Button, Card, Screen…), one component per file, kebab-case
src/hooks/        reusable hooks (use-*.ts)
src/domain/       PURE business logic, no React / React Native imports, fully unit-tested
src/db/           Drizzle schema, client, migrations (generated), queries
src/store/        Zustand stores
src/services/     side effects: notifications, audio, haptics, media files, keep-awake
src/catalog/      starter library + library import (schema validation, media copy, SQLite write)
src/splash/       animated splash (frame function is the source of truth)
src/utils/        small shared helpers
src/theme.ts      design tokens: colors, spacing, radius, typography
```

## Code rules

- TypeScript strict (`noUncheckedIndexedAccess` on). No `any`; validate external data with Zod.
- **Reuse before writing**: check `src/components`, `src/hooks`, `src/utils` first.
  A function used in two places moves to `src/utils` (or `src/domain` if it is business logic).
  Stateful logic reused by several components moves into a hook in `src/hooks`.
- **Keep files small**: screens and components stay under ~150 lines; split into sub-components
  (colocated in the screen folder if private). ESLint warns above 250 lines.
- Colors, spacing, fonts only from `src/theme.ts`; text only through `AppText`.
- Business rules live in `src/domain` as pure functions with colocated `*.test.ts` files; the UI
  only calls them. Domain time comes from parameters (`now`), never `Date.now()` inside rules.
- Timers are timestamp-based (`endsAt`), never `setInterval` countdowns.
- Calendar days are local `YYYY-MM-DD`; day arithmetic is done at local noon (DST-safe).
- Live data: `useLiveQuery` from `src/hooks/use-live-query.ts` (coalesced per table), never
  drizzle's own, which re-queries once per changed row and freezes the app on bulk writes.
- Performance: no heavy work in render; memoise lists; FlatList for long lists; never load media
  into JS memory (copy files by URI); animations run on the UI thread (Reanimated worklets).
- Security: no secrets in the repo; validate every imported file (Zod) and path; keep user media
  in the app's private storage; least Android permissions; no network calls except those the user
  triggers (video URL links).
- Accessibility: touch targets ≥ 48 dp, `accessibilityRole`/labels on custom controls, honour
  reduced motion.

## Domain map

- `rotation.ts` gives the day type; `program.ts` builds today's `DayProgram` (circuit and cardio
  days), `program-days.ts` the push / pull / legs and isolation days, `training-history.ts` the
  rested muscle groups. A stored program of an older `PROGRAM_FORMAT` is rebuilt.
  `workout-plan.ts` flattens the program into `WorkoutStep`s;
  `workout-machine.ts` (+ `workout-state.ts`, `workout-transitions.ts`, `workout-time.ts`) is the
  reducer the workout screen drives with `TICK(now)`.
- `progression.ts` / `cardio.ts` / `calibration.ts` update an exercise after a session;
  `plates.ts` turns loads into plates per side.
- `reminder-plan.ts` + `reminder-messages.ts` produce the notifications to schedule;
  `notification-actions.ts` decides what the buttons do. `src/db/reminder-input.ts` gathers the
  input; `src/services/notifications.ts` schedules (serialised `rescheduleReminders()`),
  `notification-responses.ts` handles taps, `notification-task.ts` (loaded by `index.ts`, the app
  entry) runs the background buttons.
- `exercise-selection.ts` (the user's list: chains are one choice, 2 per category),
  `exercise-filter.ts` (Exercises tab), `custom-exercise.ts`, `time-list.ts`, `starting-levels.ts`.
- Workout screen: `src/screens/workout/` (`use-workout.ts` drives the reducer with a 250 ms display
  tick, plays `cuesBetween` cues via `src/services/workout-feedback.ts`, saves the active workout
  under `active_workout` and calls `saveSession` at the end). Sounds are generated by
  `scripts/generate-sounds.mjs`.
- Onboarding: `src/app/onboarding/*` → `src/screens/onboarding/*`; the root stack guards the tabs with
  `Stack.Protected` on `useAppStore().onboarded` (loaded once at startup by `use-database.ts`).
- Editors shared by onboarding and Settings live in `src/components` (`equipment-checklist`,
  `weights-editor`, `reminder-schedule-editor`). They read the DB once on mount and write through;
  free-text values use `CommitField` (commits whenever the text parses).
- Progress: `calendar.ts`, `badges.ts`, `exercise-history.ts` (domain); `src/db/progress-repository.ts`,
  `session-history-repository.ts` (past sessions; texts in `src/utils/session-labels.ts`),
  `measurement-repository.ts`; charts in `src/components/bar-chart.tsx` / `line-chart.tsx`.
- Backup: `src/db/backup-schema.ts` (Zod, format `repquest-backup` v1, user-media paths only),
  `backup-repository.ts` (export, `clearUserData`, `restoreBackup` in one transaction),
  `src/services/backup.ts` (pickers, size check, re-seed defaults, reminders).
- User media: `src/services/exercise-media.ts` copies picked files to `documentDirectory/user-media/`.
- `src/catalog`: `library-schema.ts` (format shared with `tools/catalog-builder`; optional
  `starterGuides` give starter exercises an animation and steps on import), `starter/`
  (our 53 exercises, no media), `import-plan.ts` (pure), `src/db/catalog-repository.ts` (transaction),
  `src/services/library-import.ts` (folder picker + media copy).

## Workflow

- Commit **per feature or whenever the subject changes**, small and focused.
- A local `.git/hooks/pre-commit` runs `npm run check` and blocks failing commits.
- Before each commit: `npm run check` passes, then review the diff for quality (reuse, file size,
  hooks/utils extraction), security and performance. Fix before committing.
- Never commit `docs/`, `tools/` or generated library folders.
- Test on the phone (`adb devices`) when a change affects rendering.
