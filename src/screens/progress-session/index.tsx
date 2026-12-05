import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { db } from '@/db/client';
import { sessionDetail, type SessionExerciseDetail } from '@/db/session-history-repository';
import { DAY_TYPE_LABEL } from '@/domain/rotation';
import { spacing } from '@/theme';
import { cardioLogText, dayDate, FEELING_LABELS, setsText } from '@/utils/session-labels';

/** One past session: its day, time and status, then each exercise with what was done. */
export function ProgressSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [detail] = useState(() => sessionDetail(db, id));
  if (!detail)
    return (
      <Screen underHeader>
        <AppText tone="muted">This session no longer exists.</AppText>
      </Screen>
    );
  const { summary: s, exercises } = detail;
  const status = s.minimal
    ? 'Minimum version'
    : s.bonus
      ? 'Bonus session'
      : s.validated
        ? 'Day validated'
        : 'Not validated';
  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: dayDate(s.date) }} />
      <Card style={styles.card}>
        <AppText variant="heading">{DAY_TYPE_LABEL[s.dayType]}</AppText>
        <AppText tone="muted">
          {Math.max(1, Math.round(s.effectiveSeconds / 60))} min of effort · {status}
        </AppText>
      </Card>
      {exercises.map((e) => (
        <ExerciseCard key={e.id} e={e} />
      ))}
    </Screen>
  );
}

function ExerciseCard({ e }: { e: SessionExerciseDetail }) {
  return (
    <Card style={styles.card}>
      <ListRow
        title={e.name}
        onPress={() =>
          router.push({ pathname: '/progress/exercise/[id]', params: { id: e.exerciseId } })
        }
      />
      <AppText>{e.cardio ? cardioLogText(e.cardio) : setsText(e.sets)}</AppText>
      {e.isCalibration ? (
        <AppText variant="caption" tone="muted">
          Started with a test set.
        </AppText>
      ) : null}
      {e.feeling ? (
        <AppText variant="caption" tone="muted">
          Feeling: {FEELING_LABELS[e.feeling]}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
});
