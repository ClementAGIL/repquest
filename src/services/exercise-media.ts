/**
 * Images and videos attached to exercise cards. Picked files are COPIED into the app's private
 * storage (they survive gallery clean-ups), by URI, never loaded into JS memory.
 */
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import {
  MAX_USER_MEDIA_BYTES,
  mediaExtension,
  mediaFileName,
  type UserMediaKind,
} from '@/utils/user-media';

export class MediaError extends Error {}

const mediaDir = () => new Directory(Paths.document, 'user-media');

export type MediaSource = 'library' | 'camera';

/** Opens the gallery (or the camera for images); null when cancelled. */
export async function pickMedia(
  kind: UserMediaKind,
  source: MediaSource = 'library',
): Promise<ImagePicker.ImagePickerAsset | null> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: kind === 'image' ? 'images' : 'videos',
    quality: 0.8,
  };
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new MediaError('Camera permission was not granted.');
  }
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  return result.canceled ? null : (result.assets[0] ?? null);
}

/** Copies a picked file into private storage and returns its new URI. */
export async function storeMedia(
  exerciseId: string,
  kind: UserMediaKind,
  asset: Pick<ImagePicker.ImagePickerAsset, 'uri' | 'mimeType'>,
  now: number = Date.now(),
): Promise<string> {
  const ext = mediaExtension(kind, asset.uri, asset.mimeType);
  if (!ext) throw new MediaError(`This ${kind} format is not supported.`);
  const source = new File(asset.uri);
  if (source.size > MAX_USER_MEDIA_BYTES[kind]) throw new MediaError(`This ${kind} is too large.`);
  const dir = mediaDir();
  dir.create({ intermediates: true, idempotent: true });
  const target = new File(dir, mediaFileName(exerciseId, kind, ext, now));
  await source.copy(target);
  return target.uri;
}

/** Deletes a stored media file; ignores URIs outside the app's media folder. */
export function deleteMedia(uri: string | null): void {
  if (!uri || uri.includes('..') || !uri.startsWith(mediaDir().uri)) return;
  const file = new File(uri);
  if (file.exists) file.delete();
}
