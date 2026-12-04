import { router } from 'expo-router';

import { WeightsEditor } from '@/components/weights-editor';

import { OnboardingFrame } from './onboarding-frame';
import { stepHref } from './steps';

export function WeightsStep() {
  return (
    <OnboardingFrame
      step="weights"
      title="Weights"
      intro="The app turns every target load into the plates to put on each side."
      onNext={() => router.push(stepHref('exercises'))}
    >
      <WeightsEditor />
    </OnboardingFrame>
  );
}
