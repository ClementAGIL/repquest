/** Naming and limits for media the user attaches to an exercise card (pure, tested). */

export type UserMediaKind = 'image' | 'video';

export const MAX_USER_MEDIA_BYTES: Record<UserMediaKind, number> = {
  image: 20 * 1024 * 1024,
  video: 200 * 1024 * 1024,
};

const EXTENSIONS: Record<UserMediaKind, readonly string[]> = {
  image: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif'],
  video: ['mp4', 'webm', 'mkv', '3gp', 'mov'],
};

const MIME_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/x-matroska': 'mkv',
  'video/3gpp': '3gp',
  'video/quicktime': 'mov',
};

/** Allowed extension of a picked file, from its MIME type or its URI; null when unsupported. */
export function mediaExtension(
  kind: UserMediaKind,
  uri: string,
  mimeType?: string | null,
): string | null {
  const fromMime = mimeType ? MIME_EXTENSION[mimeType.toLowerCase()] : undefined;
  const fromUri = /\.([a-z0-9]{2,5})$/i.exec(uri.split(/[?#]/)[0] ?? '')?.[1]?.toLowerCase();
  const ext = fromMime ?? fromUri;
  return ext && EXTENSIONS[kind].includes(ext) ? ext : null;
}

/** File name in the app's private media folder: `<safe id>-<kind>-<now>.<ext>`. */
export function mediaFileName(exerciseId: string, kind: UserMediaKind, ext: string, now: number) {
  const safeId = exerciseId.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 64);
  return `${safeId}-${kind}-${now}.${ext}`;
}

/** Only https links are opened (video links such as YouTube). */
export function parseVideoUrl(text: string): string | null {
  try {
    const url = new URL(text.trim());
    return url.protocol === 'https:' && url.hostname.includes('.') ? url.toString() : null;
  } catch {
    return null;
  }
}
