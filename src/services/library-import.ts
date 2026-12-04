/**
 * Settings › Exercise library › Import: reads a `repquest-library-<version>/` folder picked with
 * the Android folder picker (Storage Access Framework) and installs it.
 *
 * Safety: JSON files are size-checked before being read and validated with the shared schema; only
 * media listed in the manifest are copied, file by file (never loaded into JS memory), with their
 * announced size checked. Media go to a fresh staging folder; the previous library stays active
 * until the single database transaction commits, then older folders are deleted.
 */
import { Directory, File, Paths } from 'expo-file-system';

import {
  LibraryImportError,
  MAX_EXERCISES_FILE_BYTES,
  MAX_MANIFEST_FILE_BYTES,
  parseLibraryFile,
  parseManifest,
  planCatalogUpdate,
} from '@/catalog/import-plan';
import type { LibraryManifest } from '@/catalog/library-schema';
import { applyCatalogUpdate, exerciseIdsInUse, loadStoredRefs } from '@/db/catalog-repository';
import { db as defaultDb, type Database } from '@/db/client';

const COPY_BATCH = 8;

export interface ImportProgress {
  copied: number;
  total: number;
}

export interface ImportResult {
  version: string;
  added: number;
  updated: number;
  orphaned: number;
  removed: number;
}

/** Lets the user pick the library folder; null when cancelled. */
export async function pickLibraryFolder(): Promise<Directory | null> {
  try {
    return await Directory.pickDirectoryAsync();
  } catch {
    return null;
  }
}

const libraryRoot = () => new Directory(Paths.document, 'library');

function childByName(dir: Directory, name: string): File | Directory | undefined {
  return dir.list().find((entry) => entry.name === name);
}

async function readJsonFile(dir: Directory, name: string, maxBytes: number): Promise<string> {
  const entry = childByName(dir, name);
  if (!(entry instanceof File)) throw new LibraryImportError(`${name} is missing from the folder.`);
  if (entry.size > maxBytes) throw new LibraryImportError(`${name} is too large.`);
  return entry.text();
}

async function copyMedia(
  source: Directory,
  manifest: LibraryManifest,
  target: Directory,
  onProgress: (p: ImportProgress) => void,
): Promise<void> {
  const total = manifest.media.length;
  if (total === 0) return;
  const mediaDir = childByName(source, 'media');
  if (!(mediaDir instanceof Directory))
    throw new LibraryImportError('The media folder is missing.');
  const files = new Map(
    mediaDir
      .list()
      .filter((e): e is File => e instanceof File)
      .map((f) => [f.name, f]),
  );
  const targetMedia = new Directory(target, 'media');
  targetMedia.create({ intermediates: true });

  let copied = 0;
  for (let i = 0; i < total; i += COPY_BATCH) {
    const batch = manifest.media.slice(i, i + COPY_BATCH);
    await Promise.all(
      batch.map(async ({ path, bytes }) => {
        const name = path.slice('media/'.length);
        const file = files.get(name);
        if (!file) throw new LibraryImportError(`Media ${name} is missing.`);
        if (file.size !== bytes) throw new LibraryImportError(`Media ${name} is incomplete.`);
        await file.copy(new File(targetMedia, name));
      }),
    );
    copied += batch.length;
    onProgress({ copied, total });
  }
}

/** Deletes every library folder except `keep` (older versions, failed attempts). */
function deleteOtherFolders(keep: Directory) {
  for (const entry of libraryRoot().list()) {
    if (entry.uri !== keep.uri) entry.delete();
  }
}

export async function importLibrary(
  source: Directory,
  onProgress: (p: ImportProgress) => void = () => {},
  db: Database = defaultDb,
  now: number = Date.now(),
): Promise<ImportResult> {
  const manifest = parseManifest(
    await readJsonFile(source, 'manifest.json', MAX_MANIFEST_FILE_BYTES),
  );
  const { exercises, starterGuides } = parseLibraryFile(
    await readJsonFile(source, 'exercises.json', MAX_EXERCISES_FILE_BYTES),
    manifest,
  );
  const plan = planCatalogUpdate(exercises, loadStoredRefs(db), exerciseIdsInUse(db));

  const root = libraryRoot();
  root.create({ intermediates: true, idempotent: true });
  const staging = new Directory(root, `${manifest.libraryVersion}-${now}`);
  try {
    staging.create();
    await copyMedia(source, manifest, staging, onProgress);
    const mediaUriOf = (media: string | null) => (media ? new File(staging, media).uri : null);
    applyCatalogUpdate(
      db,
      plan,
      {
        version: manifest.libraryVersion,
        attribution: manifest.attribution,
        exerciseCount: exercises.length,
      },
      mediaUriOf,
      now,
      Object.entries(starterGuides).map(([id, g]) => ({
        id,
        mediaUri: mediaUriOf(g.media),
        instructions: g.instructions,
      })),
    );
  } catch (error) {
    if (staging.exists) staging.delete();
    throw error;
  }
  deleteOtherFolders(staging);
  return {
    version: manifest.libraryVersion,
    added: plan.addedIds.length,
    updated: plan.updatedIds.length,
    orphaned: plan.orphanIds.length,
    removed: plan.deleteIds.length,
  };
}
