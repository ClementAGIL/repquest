import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ChipGroup } from '@/components/chip-group';
import { LineChart } from '@/components/line-chart';
import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { db } from '@/db/client';
import {
  deleteMeasurement,
  measurementsQuery,
  saveMeasurement,
  type MeasurementInput,
} from '@/db/measurement-repository';
import { toIsoDate } from '@/domain/dates';
import { spacing } from '@/theme';
import { shortDate } from '@/utils/format';

import { EntryForm } from './entry-form';
import { MEASURES, type MeasureKey } from './fields';

const load = () => measurementsQuery(db).all();
const todayDate = () => toIsoDate(Date.now());

/** F6: body measurements — today's entry, a curve per measure, and every entry. */
export function MeasurementsScreen() {
  const [rows, setRows] = useState(load);
  const [measure, setMeasure] = useState<MeasureKey>('waistCm');
  const [today] = useState(todayDate);
  const label = MEASURES.find((m) => m.key === measure)!.label;
  const points = rows
    .filter((r) => r[measure] !== null)
    .map((r) => ({
      key: r.id,
      value: r[measure]!,
      description: `${shortDate(r.date)}: ${label.toLowerCase()} ${r[measure]} cm`,
    }));

  const save = (m: MeasurementInput) => {
    saveMeasurement(db, m);
    setRows(load());
  };
  const remove = (id: string, date: string) =>
    Alert.alert(`Delete the entry of ${shortDate(date)}?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteMeasurement(db, id);
          setRows(load());
        },
      },
    ]);

  return (
    <Screen underHeader>
      <EntryForm
        key={rows.length}
        date={today}
        existing={rows.find((r) => r.date === today)}
        onSave={save}
      />
      <Card style={styles.card}>
        <SectionHeader title="Over time" />
        <ChipGroup
          options={MEASURES.map((m) => ({ value: m.key, label: m.label }))}
          value={measure}
          onChange={setMeasure}
        />
        {points.length > 1 ? (
          <LineChart key={measure} points={points} />
        ) : (
          <AppText tone="muted">Two entries are needed for a curve.</AppText>
        )}
      </Card>
      {rows.length > 0 ? (
        <Card>
          {[...rows].reverse().map((r) => (
            <ListRow
              key={r.id}
              title={shortDate(r.date)}
              subtitle={MEASURES.filter((m) => r[m.key] !== null)
                .map((m) => `${m.label} ${r[m.key]}`)
                .join(' · ')}
              onLongPress={() => remove(r.id, r.date)}
            />
          ))}
          <AppText variant="caption" tone="muted">
            Long-press an entry to delete it.
          </AppText>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
