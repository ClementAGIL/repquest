import { exerciseHistory } from './exercise-history';

const set = (
  sessionId: string,
  date: string,
  kg: number | null,
  reps: number | null,
  sec: number | null = null,
) => ({
  sessionId,
  date,
  doneKg: kg,
  doneReps: reps,
  doneSeconds: sec,
});

describe('exerciseHistory', () => {
  it('groups per session, newest first, with 1RM, volume and records', () => {
    const h = exerciseHistory([
      set('a', '2026-12-01', 20, 10),
      set('a', '2026-12-01', 20, 8),
      set('b', '2026-12-03', 22, 8),
    ]);
    expect(h.sessions.map((s) => s.date)).toEqual(['2026-12-03', '2026-12-01']);
    expect(h.sessions[1]).toMatchObject({ sets: ['20 kg × 10', '20 kg × 8'], volumeKg: 360 });
    expect(h.sessions[1]?.oneRepMaxKg).toBeCloseTo(26.7, 1);
    expect(h).toMatchObject({ bestKg: 22, bestReps: 10 });
    expect(h.bestOneRepMaxKg).toBeCloseTo(27.9, 1);
  });

  it('describes bodyweight and timed sets', () => {
    const h = exerciseHistory([
      set('a', '2026-12-01', null, 12),
      set('b', '2026-12-02', null, null, 45),
    ]);
    expect(h.sessions.map((s) => s.sets[0])).toEqual(['45 s', '12 reps']);
    expect(h.bestOneRepMaxKg).toBeNull();
  });
});
