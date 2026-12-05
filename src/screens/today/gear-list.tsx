import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { ALWAYS_OWNED } from '@/domain/equipment';
import type { DayProgram } from '@/domain/program';
import { useEquipmentNames } from '@/hooks/use-equipment-names';
import type { TodayData } from '@/hooks/use-today';
import { spacing } from '@/theme';
import { plannedLoadText } from '@/utils/program-labels';

const exerciseIds = (program: DayProgram) =>
  program.items.flatMap((i) => (i.type === 'circuit' ? i.exerciseIds : [i.exerciseId]));

/** Loads to prepare, in session order: "Bench press: 32 kg in total · each side…". */
function loadsOf(today: TodayData) {
  const out: { name: string; load: string }[] = [];
  for (const item of today.program.items) {
    if (item.type !== 'exercise') continue;
    const def = today.defs.get(item.exerciseId);
    if (!def?.implement) continue;
    const empty = today.emptyKgOf(def.implement);
    const load = plannedLoadText(
      item.prescription,
      def.implement,
      empty,
      today.inventory,
      def.compound,
    );
    if (load) out.push({ name: def.name, load });
  }
  return out;
}

/** "Get your gear ready": owned equipment the session needs, then the loads to prepare. */
export function GearList({ today }: { today: TodayData }) {
  const { nameOf, owned } = useEquipmentNames();
  const gear = useMemo(() => {
    const ids = new Set<string>();
    for (const id of exerciseIds(today.program)) {
      for (const group of today.defs.get(id)?.requires ?? []) {
        const pick = group.find((g) => owned.has(g));
        if (pick && !(ALWAYS_OWNED as readonly string[]).includes(pick)) ids.add(pick);
      }
    }
    return [...ids].map(nameOf);
  }, [today, owned, nameOf]);
  const loads = useMemo(() => loadsOf(today), [today]);

  if (gear.length === 0 && loads.length === 0) return null;
  return (
    <Card style={styles.card}>
      <SectionHeader title="Get your gear ready" />
      {gear.map((name) => (
        <AppText key={name}>• {name}</AppText>
      ))}
      {loads.length > 0 ? (
        <AppText variant="label" tone="muted" style={styles.loads}>
          Loads
        </AppText>
      ) : null}
      {loads.map((l) => (
        <View key={l.name} style={styles.load}>
          <AppText variant="bodyStrong">{l.name}</AppText>
          <AppText variant="caption" tone="muted">
            {l.load}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  loads: { marginTop: spacing.sm },
  load: { gap: spacing.xxs },
});
