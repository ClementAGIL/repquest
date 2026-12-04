/**
 * Pure part of the library import: parse + validate the folder's JSON files, then work out how the
 * stored catalogue changes. User data (overrides, custom exercises, history) is never touched;
 * an exercise that disappears from the new version is kept (orphaned) when it is selected or has
 * history, and removed otherwise.
 */
import {
  LIBRARY_FORMAT_VERSION,
  libraryExercisesFileSchema,
  libraryManifestSchema,
  type LibraryExercise,
  type LibraryManifest,
  type StarterGuide,
} from './library-schema';

/** Biggest exercises.json accepted (the real file is a few MB). */
export const MAX_EXERCISES_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_MANIFEST_FILE_BYTES = 2 * 1024 * 1024;

export class LibraryImportError extends Error {
  override name = 'LibraryImportError';
}

function parseJson(text: string, file: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new LibraryImportError(`${file} is not valid JSON.`);
  }
}

export function parseManifest(text: string): LibraryManifest {
  const result = libraryManifestSchema.safeParse(parseJson(text, 'manifest.json'));
  if (!result.success) throw new LibraryImportError('manifest.json does not match the format.');
  if (result.data.formatVersion !== LIBRARY_FORMAT_VERSION) {
    throw new LibraryImportError(
      `This library uses format ${result.data.formatVersion}; this app reads format ${LIBRARY_FORMAT_VERSION}. Update the app or rebuild the library.`,
    );
  }
  return result.data;
}

export interface ParsedLibrary {
  exercises: LibraryExercise[];
  starterGuides: Record<string, StarterGuide>;
}

export function parseExercises(text: string, manifest: LibraryManifest): LibraryExercise[] {
  return parseLibraryFile(text, manifest).exercises;
}

/** exercises.json, checked against the manifest (count, every media listed). */
export function parseLibraryFile(text: string, manifest: LibraryManifest): ParsedLibrary {
  const result = libraryExercisesFileSchema.safeParse(parseJson(text, 'exercises.json'));
  if (!result.success) {
    const issue = result.error.issues[0];
    const where = issue ? ` (${issue.path.join('.')}: ${issue.message})` : '';
    throw new LibraryImportError(`exercises.json does not match the format${where}.`);
  }
  const { exercises, starterGuides = {} } = result.data;
  if (exercises.length !== manifest.exerciseCount) {
    throw new LibraryImportError(
      'exercises.json and manifest.json disagree on the exercise count.',
    );
  }
  const listed = new Set(manifest.media.map((m) => m.path));
  const unlisted = exercises.find((e) => e.media !== null && !listed.has(e.media));
  if (unlisted) {
    throw new LibraryImportError(`Media of "${unlisted.name}" is not listed in manifest.json.`);
  }
  const guideMedia = Object.values(starterGuides).find((g) => g.media && !listed.has(g.media));
  if (guideMedia) {
    throw new LibraryImportError(
      `Starter media ${guideMedia.media} is not listed in manifest.json.`,
    );
  }
  return { exercises, starterGuides };
}

export interface StoredExerciseRef {
  id: string;
  source: 'starter' | 'library' | 'custom';
}

export interface CatalogUpdatePlan {
  upserts: LibraryExercise[];
  addedIds: string[];
  updatedIds: string[];
  /** Gone from the new version but selected or with history: kept, flagged as orphaned. */
  orphanIds: string[];
  /** Gone from the new version and unused: deleted. */
  deleteIds: string[];
}

export function planCatalogUpdate(
  incoming: readonly LibraryExercise[],
  stored: readonly StoredExerciseRef[],
  inUse: ReadonlySet<string>,
): CatalogUpdatePlan {
  const reserved = new Set(stored.filter((s) => s.source !== 'library').map((s) => s.id));
  const clash = incoming.find((e) => reserved.has(e.id));
  if (clash) {
    throw new LibraryImportError(
      `Exercise id "${clash.id}" is already used by a built-in or custom exercise.`,
    );
  }
  const storedLibrary = new Set(stored.filter((s) => s.source === 'library').map((s) => s.id));
  const incomingIds = new Set(incoming.map((e) => e.id));
  const gone = [...storedLibrary].filter((id) => !incomingIds.has(id));
  return {
    upserts: [...incoming],
    addedIds: incoming.filter((e) => !storedLibrary.has(e.id)).map((e) => e.id),
    updatedIds: incoming.filter((e) => storedLibrary.has(e.id)).map((e) => e.id),
    orphanIds: gone.filter((id) => inUse.has(id)),
    deleteIds: gone.filter((id) => !inUse.has(id)),
  };
}
