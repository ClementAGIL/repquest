import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { ChipGroup } from '@/components/chip-group';
import { SectionHeader } from '@/components/section-header';
import { Stepper } from '@/components/stepper';
import { db } from '@/db/client';
import { applyOnboardingProfile } from '@/db/onboarding';
import { getProfile } from '@/db/settings-repository';
import type { Goal, Level, Profile, PushUpVariant } from '@/domain/settings';
import { spacing } from '@/theme';

import { OnboardingFrame } from './onboarding-frame';
import { SparedAreas } from './spared-areas';
import { stepHref } from './steps';

const GOALS = [
  { value: 'weight_loss', label: 'Lose weight' },
  { value: 'strength', label: 'Get stronger' },
  { value: 'fitness', label: 'Get fit' },
] as const satisfies readonly { value: Goal; label: string }[];

const LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
] as const satisfies readonly { value: Level; label: string }[];

const PUSH_UP_VARIANTS = [
  { value: 'knee', label: 'On my knees' },
  { value: 'classic', label: 'Classic' },
] as const satisfies readonly { value: PushUpVariant; label: string }[];

export function ProfileStep() {
  const [profile, setProfile] = useState<Profile>(() => getProfile(db));
  const update = (patch: Partial<Profile>) => setProfile((p) => ({ ...p, ...patch }));
  const { pushUps } = profile;

  const next = () => {
    applyOnboardingProfile(db, profile);
    router.push(stepHref('equipment'));
  };

  return (
    <OnboardingFrame
      step="profile"
      title="About you"
      intro="A light profile: it sets where your exercises start."
      onNext={next}
    >
      <View style={styles.group}>
        <SectionHeader title="Goal" />
        <ChipGroup options={GOALS} value={profile.goal} onChange={(goal) => update({ goal })} />
      </View>
      <View style={styles.group}>
        <SectionHeader title="Level" />
        <ChipGroup options={LEVELS} value={profile.level} onChange={(level) => update({ level })} />
      </View>
      <SparedAreas
        value={profile.sparedAreas}
        onChange={(sparedAreas) => update({ sparedAreas })}
      />
      <Card style={styles.group}>
        <SectionHeader title="Today, in a row" hint="Count clean reps, not your absolute max." />
        <ChipGroup
          options={PUSH_UP_VARIANTS}
          value={pushUps.variant}
          onChange={(variant) => update({ pushUps: { ...pushUps, variant } })}
        />
        <Stepper
          label="Push-ups"
          value={pushUps.count}
          max={100}
          onChange={(count) => update({ pushUps: { ...pushUps, count } })}
        />
        <Stepper
          label="Squats"
          value={profile.squats}
          max={200}
          onChange={(squats) => update({ squats })}
        />
      </Card>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
});
