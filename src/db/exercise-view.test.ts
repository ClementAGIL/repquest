import { toExerciseRow } from '@/catalog/to-row';
import { STARTER_EXERCISES } from '@/catalog/starter';

import { mergeExercise, type ExerciseRecord, type OverrideRecord } from './exercise-view';

const record = {
  ...toExerciseRow(
    STARTER_EXERCISES.find((e) => e.id === 'hammer-curl')!,
    'starter',
    's1',
    null,
  ),
} as ExerciseRecord;

const override: OverrideRecord = {
  exerciseId: 'hammer-curl',
  selected: true,
  favorite: false,
  name: 'My hammer curl',
  cue: null,
  repMin: 8,
  repMax: null,
  endMode: 'tempo',
  tempoSecPerRep: 2,
  imageUri: 'file:///img.jpg',
  videoUri: null,
  videoUrl: 'https://example.com/v',
};

describe('mergeExercise', () => {
  it('returns the stored exercise, unselected, without an override', () => {
    const view = mergeExercise(record, null);
    expect(view).toMatchObject({ name: 'Hammer curl', repMin: 10, repMax: 15, selected: false });
  });

  it('uses the default set end mode unless the exercise sets its own', () => {
    expect(mergeExercise(record, null, 'tempo').endMode).toBe('tempo');
    expect(mergeExercise(record, { ...override, endMode: 'manual' }, 'tempo').endMode).toBe(
      'manual',
    );
  });

  it('applies only the overridden fields', () => {
    const view = mergeExercise(record, override);
    expect(view).toMatchObject({
      name: 'My hammer curl',
      cue: record.cue,
      repMin: 8,
      repMax: 15,
      endMode: 'tempo',
      tempoSecPerRep: 2,
      imageUri: 'file:///img.jpg',
      videoUrl: 'https://example.com/v',
      selected: true,
    });
  });
});
