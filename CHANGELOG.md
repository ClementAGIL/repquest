# Changelog

All notable changes to RepQuest. The format follows [Keep a Changelog](https://keepachangelog.com/).
The app is not released yet: everything is under _Unreleased_, grouped by delivery step.

## [Unreleased]

### Weekly split (after testing step 6)

- New 7-day rotation: push (chest, shoulders, triceps) → legs and core → cardio → pull (back,
  rear shoulders, biceps) → isolation → cardio → isolation. It still advances on validated days.
- Strength days plan at least 3 exercises (4 from 25 min): the main compound lift first, then
  one exercise per muscle of the day not covered yet. Isolation days plan 4 single-joint
  exercises, 2 per muscle group, picking the groups that rested longest (never one trained the
  day before); Today names them ("Isolation · Chest, Triceps").
- Push days always work chest and triceps, pull days back and biceps; the other places go to
  the day's other muscles, loaded compound lifts first.
- Planned session: 15 to 30 min, 20 min by default.
- Settings › Workout › Weekly circuit (off by default): the circuit replaces the second cardio day.
- Test sets of single-joint exercises start around 4 kg instead of 10 kg.
- Progress › Sessions: the latest sessions, then every session; each one shows its day, effort
  time, status and every exercise with its sets ("20 kg: 8, 8, 7 reps"), cardio and feeling.
- Today › Next 7 days: today and the six next days of the rotation, if every day is trained.

### Workout improvements (after testing step 6)

- Before a set: the exercise animation or photo, its key cue and the steps on demand; smaller
  during the set. The main button stays right under the target.
- Test set explained: why it exists, what to do and a load to start from. Its form shows during
  the rest that follows it, then goes away.
- During a rest between sets the screen shows the upcoming set and its load; when the rest ends
  (3-2-1, go beep) the next set starts by itself. Between exercises the app still waits for Start.
- Clearer loads: "10 kg per dumbbell · each end: 2 × 2 kg". Today's "Get your gear ready" lists
  the load of every loaded exercise.
- Fixed: no beeps when the phone was on silent or vibrate (they now follow the media volume).
- Fixed: the set timer restarted at 0 after a pause.
- Smoother short splash: no more sweat flash or 3.7× rush (at most 2.2×, 2.5 s); the reminder
  plan is rebuilt after the splash instead of during it.
- Fixed: ticking an exercise in the Exercises tab did not update the list.
- Exercises tab: ticks show at once; rows show favourite, image and video icons; a media filter
  (with image, with video, image + video). Body part, muscle and media filters are drop-downs; the
  muscle list groups the free-text muscle names (16 groups: chest, glutes, quads…) and only lists
  the muscles of the chosen body part.
- Exercise card and workout: the animation shows at a fixed size (180 dp, 140 dp during a set) so
  the 180 px library GIFs stay sharp, with the muscles worked as tags beside it (target first,
  highlighted).
- An imported library can give the starter exercises an animation and steps (43 of 53 with the
  current builder).

### Step 6: progress and settings

- Progress tab: streak, record, level and XP, total minutes and sessions, a 12-week calendar
  (full day, minimum, joker, missed), minutes per week over 8 weeks, badges, and the history of
  each trained exercise (load or reps over time, every session).
- Measurements: body weight, waist and other measures with a chart per measure.
- Workout settings: daily minimum (5 or 10 min), planned session (10, 15 or 20 min), cardio
  finisher, rests, how a set ends (tap or tempo beeps), tempo, beep volume, vibrations, follow-up
  reminder and evening question time. Today's program follows the change if nothing was done yet.
- Backup and reset: export one JSON file to a folder you pick, restore it (validated, replaced in
  one transaction, nothing changes on error), or erase your data and start the onboarding again.
  Photos and videos added to exercises are not inside the backup.
- Fixed: after a library import the app froze for minutes and showed stale screens (live lists
  re-read the whole table once per imported row); they now refresh once per burst.

### Step 5: notifications

- Reminders at the times of each weekday, as one-shot notifications planned 42 days ahead and
  rebuilt on every open, return to the app, end of workout and change of times. No more reminders
  once the day is validated.
- Texts built on your numbers for the next 15 days (streak, sessions, load gains), more insistent
  after a missed day, a follow-up 15 minutes after an ignored reminder, a gear reminder 10 minutes
  before the session and a Sunday-evening weekly review.
- Buttons: Just 1 set (opens the 1-minute version), Later (+30 min), and the evening question
  "What time tomorrow?" (1 h earlier, usual time, 1 h later) answered without opening the app.
- Reminder times can be changed for today only.
- Reminder health page: notifications, exact alarms, battery optimisation, app hibernation, next
  reminder, test notification, and steps for your phone brand. A banner on Today when reminders
  are blocked; a permission step at the end of the onboarding.
- A notification when a rest ends while the app is in the background.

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
