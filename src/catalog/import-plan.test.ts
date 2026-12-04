import {
  LibraryImportError,
  parseExercises,
  parseLibraryFile,
  parseManifest,
  planCatalogUpdate,
} from './import-plan';
import type { LibraryExercise, LibraryManifest } from './library-schema';
import { define } from './starter/define';

const manifest: LibraryManifest = {
  formatVersion: 1,
  libraryVersion: 'v2',
  createdAt: '2026-12-04T18:00:00.000Z',
  source: { name: 'dataset', url: 'https://github.com/example/repo', commit: 'abc1234' },
  attribution: '© Example',
  exerciseCount: 2,
  media: [{ path: 'media/ed-0001.gif', bytes: 1000 }],
};

const ex = (id: string, media: string | null = null): LibraryExercise =>
  define({ id, name: id, category: 'upper', requires: [['bodyweight']], cue: '', media });

const file = (exercises: LibraryExercise[]) => JSON.stringify({ formatVersion: 1, exercises });

describe('parseLibraryFile', () => {
  const withGuides = (starterGuides: object) =>
    JSON.stringify({ formatVersion: 1, exercises: [ex('ed-0001'), ex('ed-0002')], starterGuides });

  it('reads the guides of starter exercises (none in older libraries)', () => {
    const guide = { media: 'media/ed-0001.gif', instructions: ['Lie down.', 'Press.'] };
    expect(parseLibraryFile(withGuides({ 'push-up': guide }), manifest).starterGuides).toEqual({
      'push-up': guide,
    });
    expect(parseLibraryFile(file([ex('a'), ex('b')]), manifest).starterGuides).toEqual({});
  });

  it('refuses guide media missing from the manifest and bad keys', () => {
    expect(() =>
      parseLibraryFile(withGuides({ x: { media: 'media/nope.gif', instructions: [] } }), manifest),
    ).toThrow('not listed');
    expect(() =>
      parseLibraryFile(withGuides({ '../x': { media: null, instructions: [] } }), manifest),
    ).toThrow(LibraryImportError);
  });
});

describe('parseManifest', () => {
  it('reads a valid manifest', () => {
    expect(parseManifest(JSON.stringify(manifest)).libraryVersion).toBe('v2');
  });

  it('refuses invalid JSON, wrong shapes and unsupported format versions', () => {
    expect(() => parseManifest('{nope')).toThrow(LibraryImportError);
    expect(() => parseManifest('{}')).toThrow('does not match');
    expect(() => parseManifest(JSON.stringify({ ...manifest, formatVersion: 2 }))).toThrow(
      'format 2',
    );
  });
});

describe('parseExercises', () => {
  it('reads exercises consistent with the manifest', () => {
    const list = parseExercises(
      file([ex('ed-0001', 'media/ed-0001.gif'), ex('ed-0002')]),
      manifest,
    );
    expect(list.map((e) => e.id)).toEqual(['ed-0001', 'ed-0002']);
  });

  it('refuses a count mismatch and media missing from the manifest', () => {
    expect(() => parseExercises(file([ex('ed-0001')]), manifest)).toThrow('count');
    expect(() =>
      parseExercises(file([ex('ed-0001', 'media/other.gif'), ex('ed-0002')]), manifest),
    ).toThrow('not listed');
  });

  it('points at the first invalid field', () => {
    const bad = { ...ex('ed-0001'), category: 'legs' };
    expect(() =>
      parseExercises(JSON.stringify({ formatVersion: 1, exercises: [bad, ex('b')] }), manifest),
    ).toThrow('exercises.0.category');
  });
});

describe('planCatalogUpdate', () => {
  const stored = [
    { id: 'push-up', source: 'starter' as const },
    { id: 'my-move', source: 'custom' as const },
    { id: 'ed-0001', source: 'library' as const },
    { id: 'ed-0009', source: 'library' as const },
    { id: 'ed-0010', source: 'library' as const },
  ];

  it('adds, updates, keeps used exercises that disappeared and deletes unused ones', () => {
    const plan = planCatalogUpdate([ex('ed-0001'), ex('ed-0002')], stored, new Set(['ed-0009']));
    expect(plan).toMatchObject({
      addedIds: ['ed-0002'],
      updatedIds: ['ed-0001'],
      orphanIds: ['ed-0009'],
      deleteIds: ['ed-0010'],
    });
  });

  it('refuses ids already used by starter or custom exercises', () => {
    expect(() => planCatalogUpdate([ex('push-up')], stored, new Set())).toThrow('already used');
  });
});
