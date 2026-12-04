import { DEFAULT_PROFILE, type Profile } from './settings';
import { startingLevels } from './starting-levels';

const profile = (patch: Partial<Profile>): Profile => ({ ...DEFAULT_PROFILE, ...patch });

describe('startingLevels', () => {
  it('starts classic push-ups at 60 % of the max, within the range', () => {
    const levels = startingLevels(
      profile({ pushUps: { variant: 'classic', count: 20 }, squats: 30 }),
    );
    expect(levels.activeVariants).toEqual({ 'push-up': 'push-up', squat: 'bodyweight-squat' });
    expect(levels.targetReps).toEqual({ 'push-up': 12, 'bodyweight-squat': 18 });
  });

  it('falls back to the easier variants for low counts', () => {
    const levels = startingLevels(
      profile({ pushUps: { variant: 'classic', count: 2 }, squats: 6 }),
    );
    expect(levels.activeVariants).toEqual({ 'push-up': 'knee-push-up', squat: 'box-squat' });
    expect(levels.targetReps).toEqual({ 'knee-push-up': 5, 'box-squat': 8 });
  });
});
