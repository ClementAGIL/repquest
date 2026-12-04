# Changelog

All notable changes to RepQuest. The format follows [Keep a Changelog](https://keepachangelog.com/).
The app is not released yet: everything is under _Unreleased_, grouped by delivery step.

## [Unreleased]

### Fixed after the step 4 review

- A set ticked by hand stores its planned reps, load and duration (it counted as a failed set).
- The test-set form records the values it shows, starting at least at the empty bar.
- A minimum version validates the day only when all of its sets are done.
- Skip and Card act on the upcoming exercise during the rest between exercises.
- Starting a workout resumes today's unfinished one only in the same mode.
- A full session after a minimum version still earns the full-day XP bonus.
- Session rules (validation, streak, XP, reward) moved to a pure, tested domain module.

### Step 4: guided workout, Today screen, animated splash

- Guided workout (full-screen modal): phase, exercise, set, target and load, a large
  timestamp-based timer, then Start the set / Set done / +15 s / Skip rest / Resume.
- Calibration form after a test set (load, reps done, reps in reserve); the load becomes the
  planned load of the next sets.
- Set overview: tick a set, long-press to edit reps, load or duration.
- Controls: pause, skip or replace the exercise, open its card, finish now (with confirmation).
- Replace an exercise mid-session with another one of the same category for the sets left.
- 1–5 feeling per exercise and an end-of-session summary (effective time, XP, streak, messages).
- The workout in progress is saved on every change and resumed the same day; the screen stays awake.
- Our own synthesised beeps (countdown, go, reps, rest warning, start nudge, victory) that duck
  other audio and stay silent in silent mode, plus vibrations.
- The full splash plays again as a reward: first validated day, new streak record, 7/30/100 days.
- Today screen: streak and record, level, 5-minute gauge, today's session in blocks, equipment
  to get out, Go, the 1-minute minimum version and a bonus session.
- Today's program is stored per date. Saving a session applies progression, calibration and cardio
  rules and awards XP.
- Animated splash driven by the tested `splashFrame` function: full on first launch, short after.
- Developer menu (debug builds): restart the onboarding, replay the splash.

### Step 3: onboarding and exercise library

- First-run onboarding: profile, spared areas, equipment, weights and plates, exercise choice,
  reminder schedule.
- Exercises tab: filters, editable cards (text, image, video link or file), custom exercises.
- Settings pages: equipment, weights and plates, reminders, exercise library import.
- Reminder times are picked with the native time dialog.
- User images and videos are copied into the app's private storage.

### Step 2: domain and exercise library

- Pure, unit-tested rules: plates per side, calibration, program in blocks, double progression,
  cardio, streak, XP and levels, reminder planning, workout state machine.
- Library format (Zod schema), equipment catalogue and our own starter library (53 exercises).
- Import of a `repquest-library-<version>/` folder from Settings.

### Step 1: foundation

- Expo SDK 58 project with expo-router (tabs and full-screen modal), SQLite with Drizzle
  migrations, Zustand, Jest, dark theme and design tokens.

### Fixed

- Material tab icons on Android crashed without `expo-symbols`.
