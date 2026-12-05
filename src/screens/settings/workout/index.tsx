import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ChipGroup } from '@/components/chip-group';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import { TimeChip } from '@/components/time-chip';
import { ToggleRow } from '@/components/toggle-row';
import { spacing } from '@/theme';

import { useSettingsDraft } from './use-settings-draft';

const MINIMUM = [
  { value: '5', label: '5 min' },
  { value: '10', label: '10 min' },
] as const;
const PLANNED = [
  { value: '15', label: '15 min' },
  { value: '20', label: '20 min' },
  { value: '25', label: '25 min' },
  { value: '30', label: '30 min' },
] as const;
const END_MODE = [
  { value: 'manual', label: 'I tap Set done' },
  { value: 'tempo', label: 'Tempo beeps' },
] as const;

/** F8: daily minimum, session length, rests, set end mode, sound and the evening question. */
export function WorkoutSettingsScreen() {
  const { settings, update, updateWorkout } = useSettingsDraft();
  const w = settings.workout;
  return (
    <Screen underHeader>
      <Card style={styles.card}>
        <SectionHeader title="Daily minimum" hint="Effective minutes that validate the day." />
        <ChipGroup
          options={MINIMUM}
          value={String(settings.minDailyMinutes) as '5' | '10'}
          onChange={(v) => update({ minDailyMinutes: Number(v) })}
        />
        <SectionHeader
          title="Planned session"
          hint="3 exercises (4 from 25 min, 4 on isolation days); sets follow this time."
        />
        <ChipGroup
          options={PLANNED}
          value={String(w.plannedMinutes) as (typeof PLANNED)[number]['value']}
          onChange={(v) => updateWorkout({ plannedMinutes: Number(v) })}
        />
        <ToggleRow
          label="Cardio finisher"
          description="An optional 5 minutes at the end."
          value={settings.finisherEnabled}
          onChange={(finisherEnabled) => update({ finisherEnabled })}
        />
        <ToggleRow
          label="Weekly circuit"
          description="Replaces the second cardio day: 4 exercises back to back, 40 s on, 20 s off."
          value={settings.circuitDay}
          onChange={(circuitDay) => update({ circuitDay })}
        />
      </Card>
      <Card style={styles.card}>
        <SectionHeader title="Rest and sets" />
        <Stepper
          label="Rest, loaded"
          value={w.restLoadedSec}
          step={15}
          min={30}
          max={180}
          unit="s"
          onChange={(restLoadedSec) => updateWorkout({ restLoadedSec })}
        />
        <Stepper
          label="Rest, bodyweight"
          value={w.restUnloadedSec}
          step={15}
          min={15}
          max={120}
          unit="s"
          onChange={(restUnloadedSec) => updateWorkout({ restUnloadedSec })}
        />
        <AppText variant="label" tone="muted">
          A set ends when
        </AppText>
        <ChipGroup
          options={END_MODE}
          value={settings.defaultEndMode}
          onChange={(defaultEndMode) => update({ defaultEndMode })}
        />
        <Stepper
          label="Tempo, seconds per rep"
          value={w.secPerRep}
          min={2}
          max={6}
          unit="s"
          onChange={(secPerRep) => updateWorkout({ secPerRep })}
        />
      </Card>
      <Card style={styles.card}>
        <SectionHeader title="Sound and reminders" />
        <Stepper
          label="Beep volume"
          value={Math.round(settings.beepVolume * 100)}
          step={10}
          min={0}
          max={100}
          unit="%"
          onChange={(v) => update({ beepVolume: v / 100 })}
        />
        <ToggleRow
          label="Vibrations"
          value={settings.vibration}
          onChange={(vibration) => update({ vibration })}
        />
        <ToggleRow
          label="Follow-up reminder"
          description="A second nudge 15 min after an ignored reminder."
          value={settings.nudgeEnabled}
          onChange={(nudgeEnabled) => update({ nudgeEnabled })}
        />
        <AppText variant="label" tone="muted">
          Evening question “What time tomorrow?”
        </AppText>
        <TimeChip
          time={settings.commitmentTime}
          label="Evening question time"
          onChange={(commitmentTime) => update({ commitmentTime })}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
