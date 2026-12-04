/**
 * Starter library: exercises written for RepQuest, shipped with the app so it works right after
 * install. The full library is imported from Settings (see library-schema.ts).
 */
import type { LibraryExercise } from '../library-schema';
import { CARDIO } from './cardio';
import { CORE } from './core';
import { LOWER } from './lower';
import { UPPER } from './upper';

export const STARTER_LIBRARY_VERSION = 'starter-1';

export const STARTER_EXERCISES: readonly LibraryExercise[] = [
  ...UPPER,
  ...LOWER,
  ...CORE,
  ...CARDIO,
];
