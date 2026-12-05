# RepQuest

_for a better you_

A personal Android app for training at home every day with the equipment you already own.
Five minutes validate the day; the planned session lasts 10–15 minutes in blocks you can stop after;
loads, reps and cardio progress automatically. Built with Expo and React Native.

## Features (MVP)

- **Today**: streak, level, today's session in 5-minute blocks, a 5-minute gauge, what to get out
  and load ("8 kg = 2 + 1 kg per side"), Go and a 1-minute minimum version.
- **Guided workout**: one check box per set (per side for unilateral moves), timestamp-based
  timers, beeps that duck your music, vibrations, optional tempo mode, 1–5 feeling per exercise.
- **Automatic progression**: calibration test set, double progression (reps, then +2 kg),
  bodyweight variant chains, cardio duration then intervals.
- **Rotation**: push → legs and core → cardio → pull → isolation → cardio → isolation, advancing
  on validated days; isolation days work the most rested muscles; an optional weekly circuit.
- **Anti-procrastination reminders**: per-weekday schedules, follow-up nudge, "Just 1 set" action,
  evening commitment for tomorrow, equipment prep, absence nudges, Sunday weekly review.
- **Progress**: 12-week calendar, stats, records, measurements, XP, levels and badges.
- Exercise library you pick from and can edit (text, image, video).
- **Settings**: workout options, reminders, equipment, weights, JSON backup / restore and reset.

## Status

Personal project, not released. Built in seven delivery steps, each tested on a phone before the
next one (see [CHANGELOG.md](CHANGELOG.md)):

1. Foundation ✅
2. Domain rules and exercise library ✅
3. Onboarding and exercise library screens ✅
4. Guided workout, Today screen, animated splash ✅
5. Notifications ✅
6. Progress and Settings (history, measurements, badges, JSON export / import) ✅
7. Health Connect (write-only)

## Requirements

- Node.js 22+, JDK 17, Android SDK (`ANDROID_HOME` set), an Android phone with USB debugging.
- Windows: enable long paths, and use CMake 3.31 or newer from the Android SDK. Set
  `cmake.dir=<sdk>/cmake/<version>` in `android/local.properties` (again after each
  `npx expo prebuild`, which recreates `android/`).

## Getting started

```bash
npm install
npm run android   # builds the dev client and installs it on the connected phone
npm start         # starts Metro for later sessions
```

Quality gate (typecheck, lint, formatting, tests):

```bash
npm run check
```

Other scripts:

```bash
npm run db:generate              # new Drizzle migration after editing src/db/schema.ts
node scripts/generate-sounds.mjs # regenerate the workout beeps in assets/sounds/
```

Debug builds have a **Developer** page in Settings to restart the onboarding and replay the splash.

## Exercise library

The app ships with a **starter library of 53 exercises written for RepQuest**, so it works
right after install.

A larger library can be **imported** from _Settings › Exercise library › Import_: pick a folder
`repquest-library-<version>/` containing `manifest.json`, `exercises.json` and `media/`.
This repository does **not** contain or download any third-party exercise data or media. If you
build such a folder from a third-party dataset, you are responsible for respecting that dataset's
license and its media rights holder's terms.

## Project structure

```
src/app/         routes (expo-router)
src/screens/     screen bodies
src/components/  reusable UI
src/hooks/       reusable hooks
src/domain/      pure business logic + unit tests
src/db/          SQLite schema (Drizzle) and migrations
src/store/       Zustand stores
src/services/    notifications, audio, haptics, files
src/catalog/     starter library and library import
src/splash/      animated splash
src/theme.ts     design tokens
```

## Visual identity

| Role            | Color     |
| --------------- | --------- |
| Background      | `#16181D` |
| Accent (sun)    | `#FF6B2C` |
| Steel           | `#C9CED6` |
| Steel dark      | `#8A909A` |
| Surface (cards) | `#2A2E36` |

Fonts: [Barlow and Barlow Condensed](https://fonts.google.com/specimen/Barlow) (SIL Open Font License).

## Data and privacy

All data stays on the phone (SQLite). No account, no server, no analytics. A backup is a JSON
file you save where you choose (_Settings › Backup and reset_); restoring one validates every
row before replacing anything. The workout sounds
are synthesised by a script in this repository. Optional Health Connect
sync writes workout sessions only, never body weight.
