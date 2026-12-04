import type { Href } from 'expo-router';

/** Onboarding steps after the welcome screen, in order (the dots show progress). */
export const ONBOARDING_STEPS = [
  'profile',
  'equipment',
  'weights',
  'exercises',
  'reminders',
  'notifications',
] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const stepHref = (step: OnboardingStep): Href => `/onboarding/${step}`;
export const stepIndex = (step: OnboardingStep) => ONBOARDING_STEPS.indexOf(step);
