import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { PlannedItem } from '@/domain/program';
import type { TodayData } from '@/hooks/use-today';
import { spacing } from '@/theme';
import { BLOCK_LABELS, cardioText, loadText, prescriptionText } from '@/utils/program-labels';

/** Today's items grouped by 5-minute block, with format, load and plates. */
export function ProgramList({ today }: { today: TodayData }) {
  const { program } = today;
  return (
    <View style={styles.list}>
      {program.items.map((item, i) => {
        const newBlock = i === 0 || program.items[i - 1]!.block !== item.block;
        return (
          <Fragment key={i}>
            {newBlock ? (
              <AppText variant="label" tone="accent" style={styles.block}>
                {BLOCK_LABELS[`${item.block}`]}
              </AppText>
            ) : null}
            <ItemRow item={item} today={today} />
          </Fragment>
        );
      })}
    </View>
  );
}

function ItemRow({ item, today }: { item: PlannedItem; today: TodayData }) {
  const nameOf = (id: string) => today.defs.get(id)?.name ?? id;
  switch (item.type) {
    case 'exercise': {
      const def = today.defs.get(item.exerciseId);
      const p = item.prescription;
      const load =
        p.loadKg !== null && def?.implement
          ? loadText(p.loadKg, def.implement, today.emptyKgOf(def.implement), today.inventory)
          : p.isCalibration
            ? 'Test set: pick a load you can lift 6 to 12 times'
            : null;
      return (
        <Row title={nameOf(item.exerciseId)} lines={[prescriptionText(p, !!def?.perSide), load]} />
      );
    }
    case 'circuit':
      return (
        <Row
          title={`Circuit · ${item.rounds} rounds`}
          lines={[
            `${item.workSec} s on / ${item.restSec} s off per station`,
            item.exerciseIds.map(nameOf).join(', '),
          ]}
        />
      );
    case 'cardio':
      return <Row title={nameOf(item.exerciseId)} lines={[cardioText(item.plan)]} />;
  }
}

function Row({ title, lines }: { title: string; lines: (string | null)[] }) {
  return (
    <View style={styles.row}>
      <AppText variant="bodyStrong">{title}</AppText>
      {lines.filter(Boolean).map((line) => (
        <AppText key={line} variant="caption" tone="muted">
          {line}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  block: { marginTop: spacing.sm },
  row: { gap: spacing.xxs },
});
