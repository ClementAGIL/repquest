import { MUSCLE_GROUPS, MUSCLE_LABELS, muscleGroupsOf, worksMuscle } from './muscles';

describe('muscle groups', () => {
  it('maps synonyms to one group, ignoring case and spaces', () => {
    expect(muscleGroupsOf('Delts')).toEqual(['shoulders']);
    expect(muscleGroupsOf(' deltoids ')).toEqual(['shoulders']);
    expect(muscleGroupsOf('Quadriceps')).toEqual(['quads']);
    expect(muscleGroupsOf('latissimus dorsi')).toEqual(['lats']);
  });

  it('maps broad names to every group they cover, unknown names to none', () => {
    expect(muscleGroupsOf('legs')).toEqual(['quads', 'hamstrings']);
    expect(muscleGroupsOf('back')).toEqual(['upper_back', 'lats']);
    expect(muscleGroupsOf('full body')).toEqual([]);
  });

  it('tells whether an exercise works a group', () => {
    expect(worksMuscle(['Pectorals', 'triceps'], 'chest')).toBe(true);
    expect(worksMuscle(['Pectorals', 'triceps'], 'biceps')).toBe(false);
  });

  it('has a label for every group', () => {
    for (const g of MUSCLE_GROUPS) expect(MUSCLE_LABELS[g]).toBeTruthy();
  });
});
