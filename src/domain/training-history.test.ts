import { seededRandom } from './random';
import { lastTrainedByGroup, restedFirst } from './training-history';

describe('training history', () => {
  it('keeps the latest date of each target muscle group, ignoring cardio', () => {
    const last = lastTrainedByGroup([
      { date: '2026-12-01', category: 'upper', muscles: ['biceps', 'forearms'] },
      { date: '2026-12-03', category: 'upper', muscles: ['Biceps'] },
      { date: '2026-12-04', category: 'cardio', muscles: ['legs'] },
    ]);
    expect(last.get('biceps')).toBe('2026-12-03');
    expect(last.has('forearms')).toBe(false);
    expect(last.has('quads')).toBe(false);
  });

  it('orders rested groups first, least recent first, and groups trained yesterday last', () => {
    const last = new Map([
      ['biceps', '2026-12-09'],
      ['chest', '2026-12-05'],
      ['triceps', '2026-12-07'],
    ] as const);
    const order = restedFirst(
      ['biceps', 'chest', 'triceps', 'calves'],
      last,
      '2026-12-10',
      seededRandom(1),
    );
    expect(order).toEqual(['calves', 'chest', 'triceps', 'biceps']);
  });
});
