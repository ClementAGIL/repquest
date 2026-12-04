# Known issues

Found in the code review of 2026-12-04 (after step 4). To fix before starting step 5.
Tick an item and add the fixing commit when it is done.

## Bugs

- [x] **Ticking a set in the overview saves 0 reps / 0 kg / 0 s.**
      `src/domain/workout-machine.ts` (`toggleSet`, ~line 160) only sets `done` and `doneAt`.
      `exerciseOutcome` then treats the set as failed and can lower the target, load or variant;
      a cardio set logs 0 minutes. Unticking resets the record and erases earlier corrections.
      Fix: fill `prev.doneX ?? step.X` like `completeCurrent` does; keep corrections on untick.

- [x] **Keeping the default test-set values records nothing.**
      `src/screens/workout/calibration-form.tsx` (~line 28) only saves on change, so a user who
      really did 10 kg × 8 leaves `doneKg = null`: no calibration, the next sets have no load and
      the next session asks for a test set again.
      Fix: send `EDIT_SET` + `SET_PLANNED_LOAD` with the shown values on mount (or start blank).

- [x] **The minimum version validates the day when part of it was skipped.**
      `src/db/session-repository.ts` (~line 70) checks `minimalDone` on logs already filtered by
      `hasDoneSet`, so skipped or never-started exercises are ignored.
      Fix: check every planned item of the minimum program, skipped ones included.

- [x] **Between exercises the cursor still points at the finished exercise.**
      `src/domain/workout-machine.ts` (~line 124): `FEELING` enters `transition` without moving
      the cursor. "Next exercise" shows the finished one, "Card" opens it, and "Skip exercise"
      skips it instead of the upcoming one.
      Fix: move the cursor to the next pending step before `transition` (adjust `afterRest`).

- [x] **Starting a workout resumes today's unfinished one, whatever the mode.**
      `src/screens/workout/active-workout.ts` (`openWorkout`, ~line 39). "Minimum version" or
      `repquest://workout?quick=1` reopens an abandoned full session; a bonus session can resume
      a minimum one and save it as `minimum`.
      Fix: resume only when the stored mode matches, otherwise finish or replace the stored one.

- [x] **A full session after a minimum version loses its XP bonus.**
      `src/db/session-repository.ts` (~line 84): the 50 XP + 5 × streak bonus needs
      `firstValidation && mode === 'full'`, and `firstValidation` is false once the minimum
      validated the day.
      Fix: give the bonus to the first validated **full** session of the date.

## Minor

- [x] `src/screens/workout/edit-set-dialog.tsx` (~line 30): for a timed set with a load, the Load
      stepper is shown but never saved (only `doneSeconds` is sent).
- [x] `src/screens/workout/controls.tsx` (~line 38): "Skip exercise" is shown while paused, but the
      reducer ignores `SKIP_EXERCISE` in `paused`. Hide it or allow it.

## Code quality

- [x] Session rules live in `src/db/session-repository.ts` without tests (reward and streak
      milestones, minimum completion, XP eligibility). Move them to a pure, tested
      `src/domain/session-outcome.ts` (CLAUDE.md rule); do this first, then fix the bugs above
      with tests.
- [x] The empty-bar / empty-dumbbell lookup (`emptyKgOf`) is written three times:
      `src/screens/workout/use-workout-context.ts`, `src/hooks/use-today.ts`,
      `src/db/session-repository.ts`. Keep one helper (e.g. in `src/db/equipment-repository.ts`).

## Left over from step 4

- [x] Replace an exercise mid-session (pick an alternative from the same category).
- [ ] Rest-end alert when the app is in the background (moved to step 5, notifications).
