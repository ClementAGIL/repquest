import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import { ALWAYS_OWNED } from '@/domain/equipment';
import type { DayProgram } from '@/domain/program';
import { useEquipmentNames } from '@/hooks/use-equipment-names';
import type { TodayData } from '@/hooks/use-today';
import { spacing } from '@/theme';

const exerciseIds = (program: DayProgram) =>
  program.items.flatMap((i) => (i.type === 'circuit' ? i.exerciseIds : [i.exerciseId]));

/** "Get your gear ready": owned equipment the session needs (one per requirement group). */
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

  if (gear.length === 0) return null;
  return (
    <Card style={styles.card}>
      <SectionHeader
        title="Get your gear ready"
        hint="Loads and plates are listed with each exercise."
      />
      {gear.map((name) => (
        <AppText key={name}>• {name}</AppText>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
});
