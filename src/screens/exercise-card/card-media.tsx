import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { ExerciseAnimation } from '@/components/exercise-animation';
import { MuscleTags } from '@/components/muscle-tags';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import { getLibraryInfo } from '@/db/catalog-repository';
import { saveOverride } from '@/db/exercise-repository';
import type { ExerciseView } from '@/db/exercise-view';
import { colors, radius, spacing } from '@/theme';
import { parseVideoUrl } from '@/utils/user-media';

import { useCardMedia } from './use-card-media';

const parseOptionalUrl = (text: string) => (text.trim() === '' ? '' : parseVideoUrl(text));

export function CardMedia({ exercise }: { exercise: ExerciseView }) {
  const { busy, attach, remove } = useCardMedia(exercise);
  const attribution = exercise.mediaUri ? getLibraryInfo(db)?.attribution : null;
  return (
    <Card style={styles.card}>
      {exercise.mediaUri ? (
        <View style={styles.animation}>
          <ExerciseAnimation
            uri={exercise.mediaUri}
            muscles={exercise.muscles}
            accessibilityLabel={`How to do ${exercise.name}`}
          />
          {attribution ? (
            <AppText variant="caption" tone="muted">
              {attribution}
            </AppText>
          ) : null}
        </View>
      ) : null}
      {exercise.imageUri ? (
        <Image source={exercise.imageUri} style={styles.media} contentFit="cover" />
      ) : null}
      {exercise.videoUri ? <LocalVideo uri={exercise.videoUri} /> : null}
      {exercise.mediaUri ? null : <MuscleTags muscles={exercise.muscles} />}

      <SectionHeader title="My media" />
      <View style={styles.row}>
        <Button label="Photo" variant="secondary" disabled={busy} onPress={() => attach('image')} />
        <Button
          label="Camera"
          variant="secondary"
          disabled={busy}
          onPress={() => attach('image', 'camera')}
        />
        <Button label="Video" variant="secondary" disabled={busy} onPress={() => attach('video')} />
      </View>
      <View style={styles.row}>
        {exercise.imageUri ? (
          <Button label="Remove photo" variant="secondary" onPress={() => remove('image')} />
        ) : null}
        {exercise.videoUri ? (
          <Button label="Remove video" variant="secondary" onPress={() => remove('video')} />
        ) : null}
      </View>
      <CommitField
        label="Video link"
        placeholder="https://…"
        initialText={exercise.videoUrl ?? ''}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        parse={parseOptionalUrl}
        onCommit={(url) => saveOverride(db, exercise.id, { videoUrl: url || null })}
        errorMessage="An https:// link."
      />
      {exercise.videoUrl ? (
        <Button
          label="Open the video link"
          variant="secondary"
          onPress={() => Linking.openURL(exercise.videoUrl!)}
        />
      ) : null}
    </Card>
  );
}

function LocalVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true;
  });
  return <VideoView player={player} style={styles.media} nativeControls contentFit="contain" />;
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  media: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  animation: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
