import { useState } from 'react';
import { Alert } from 'react-native';

import { db } from '@/db/client';
import { saveOverride } from '@/db/exercise-repository';
import type { ExerciseView } from '@/db/exercise-view';
import {
  deleteMedia,
  MediaError,
  pickMedia,
  storeMedia,
  type MediaSource,
} from '@/services/exercise-media';
import type { UserMediaKind } from '@/utils/user-media';

const field = (kind: UserMediaKind) => (kind === 'image' ? 'imageUri' : 'videoUri');

/** Pick → copy into private storage → save on the card → delete the replaced file. */
export function useCardMedia(exercise: ExerciseView) {
  const [busy, setBusy] = useState(false);

  const attach = async (kind: UserMediaKind, source: MediaSource = 'library') => {
    setBusy(true);
    try {
      const asset = await pickMedia(kind, source);
      if (!asset) return;
      const uri = await storeMedia(exercise.id, kind, asset);
      const previous = exercise[field(kind)];
      saveOverride(db, exercise.id, { [field(kind)]: uri });
      deleteMedia(previous);
    } catch (e) {
      Alert.alert(
        'Could not add the file',
        e instanceof MediaError ? e.message : 'Something went wrong.',
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = (kind: UserMediaKind) => {
    const previous = exercise[field(kind)];
    saveOverride(db, exercise.id, { [field(kind)]: null });
    deleteMedia(previous);
  };

  return { busy, attach, remove };
}
