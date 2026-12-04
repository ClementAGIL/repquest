import {
  libraryExercisesFileSchema,
  libraryManifestSchema,
  mediaPath,
  type LibraryManifest,
} from './library-schema';
import { STARTER_EXERCISES } from './starter';

const manifest: LibraryManifest = {
  formatVersion: 1,
  libraryVersion: '2026.12.04-abc1234',
  createdAt: '2026-12-04T18:00:00.000Z',
  source: { name: 'exercises-dataset', url: 'https://github.com/example/repo', commit: 'abc1234' },
  attribution: '© Example',
  exerciseCount: 1,
  media: [{ path: 'media/0001.gif', bytes: 1000 }],
};

describe('library schema', () => {
  it('accepts a valid manifest', () => {
    expect(libraryManifestSchema.safeParse(manifest).success).toBe(true);
  });

  it('rejects unknown keys, non-https sources and oversized media', () => {
    expect(libraryManifestSchema.safeParse({ ...manifest, extra: 1 }).success).toBe(false);
    const http = { ...manifest, source: { ...manifest.source, url: 'http://example.com' } };
    expect(libraryManifestSchema.safeParse(http).success).toBe(false);
    const huge = { ...manifest, media: [{ path: 'media/a.gif', bytes: 50_000_000 }] };
    expect(libraryManifestSchema.safeParse(huge).success).toBe(false);
  });

  it.each(['media/../secret.gif', '/media/a.gif', 'media/sub/a.gif', 'media/a.png', 'a.gif'])(
    'rejects the unsafe media path %s',
    (path) => {
      expect(mediaPath.safeParse(path).success).toBe(false);
    },
  );

  it('rejects duplicate ids and inconsistent ranges', () => {
    const ex = STARTER_EXERCISES[0]!;
    expect(
      libraryExercisesFileSchema.safeParse({ formatVersion: 1, exercises: [ex, ex] }).success,
    ).toBe(false);
    const bad = { ...ex, repMin: 12, repMax: 8 };
    expect(
      libraryExercisesFileSchema.safeParse({ formatVersion: 1, exercises: [bad] }).success,
    ).toBe(false);
  });
});
