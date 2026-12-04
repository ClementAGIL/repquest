import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { LineChart } from '@/components/line-chart';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import { exerciseViews } from '@/db/program-repository';
import { exerciseSets } from '@/db/progress-repository';
import { exerciseHistory } from '@/domain/exercise-history';
import { spacing } from '@/theme';
import { formatKg, shortDate } from '@/utils/format';

function load(id: string) {
  return {
    name: exerciseViews(db).get(id)?.name ?? id,
    history: exerciseHistory(exerciseSets(db, id)),
  };
}

/** F6: one exercise over time — estimated 1RM curve, records, then every session (newest first). */
export function ProgressExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [{ name, history }] = useState(() => load(id));
  const curve = [...history.sessions]
    .reverse()
    .filter((s) => s.oneRepMaxKg !== null)
    .map((s, i) => ({
      key: `${s.date}-${i}`,
      value: s.oneRepMaxKg!,
      description: `${shortDate(s.date)}: estimated 1RM ${formatKg(s.oneRepMaxKg!)}`,
    }));
  const records = [
    history.bestKg !== null ? `Heaviest: ${formatKg(history.bestKg)}` : null,
    history.bestReps !== null ? `Most reps: ${history.bestReps}` : null,
    history.bestOneRepMaxKg !== null ? `Best 1RM: ${formatKg(history.bestOneRepMaxKg)}` : null,
  ].filter((r): r is string => r !== null);

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: name }} />
      {records.length > 0 ? (
        <Card style={styles.card}>
          <SectionHeader title="Records" />
          {records.map((r) => (
            <AppText key={r}>{r}</AppText>
          ))}
        </Card>
      ) : null}
      {curve.length > 1 ? (
        <Card style={styles.card}>
          <SectionHeader title="Estimated 1RM" hint="From your loaded sets of 3 to 12 reps." />
          <LineChart points={curve} />
        </Card>
      ) : null}
      <Card style={styles.card}>
        <SectionHeader title="Sessions" />
        {history.sessions.map((s, i) => (
          <View key={`${s.date}-${i}`} style={styles.session}>
            <AppText variant="bodyStrong">{shortDate(s.date)}</AppText>
            <AppText tone="muted">{s.sets.join(' · ')}</AppText>
            {s.volumeKg > 0 ? (
              <AppText variant="caption" tone="muted">
                Volume {formatKg(s.volumeKg)}
              </AppText>
            ) : null}
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  session: { gap: spacing.xxs },
});
