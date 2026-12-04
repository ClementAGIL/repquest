import { backupSchema } from './backup-schema';

const empty = {
  format: 'repquest-backup',
  version: 1,
  exportedAt: '2026-12-05T10:00:00.000Z',
  tables: {
    exercise: [],
    exerciseOverride: [],
    exerciseState: [],
    session: [],
    sessionExercise: [],
    setLog: [],
    cardioLog: [],
    measurement: [],
    reminderProfile: [{ id: 'office', name: 'Office', times: ['08:00'] }],
    weekSchedule: [{ weekday: 1, profileId: 'office', sessionTime: '18:30' }],
    dayOverride: [],
    equipment: [],
    plate: [{ kg: 1.25, count: 4 }],
    keyValue: [{ key: 'xp_total', value: 120 }],
  },
};

const withTables = (patch: Record<string, unknown[]>) => ({
  ...empty,
  tables: { ...empty.tables, ...patch },
});

describe('backupSchema', () => {
  it('accepts a valid backup', () => {
    expect(backupSchema.safeParse(empty).success).toBe(true);
    const session = {
      id: 's1',
      date: '2026-12-04',
      dayType: 'upper',
      startedAt: 1,
      effectiveSeconds: 300,
      validated: true,
    };
    expect(backupSchema.safeParse(withTables({ session: [session] })).success).toBe(true);
  });

  it('refuses another format, unknown keys and out-of-range values', () => {
    expect(backupSchema.safeParse({ ...empty, format: 'other' }).success).toBe(false);
    expect(
      backupSchema.safeParse(withTables({ keyValue: [{ key: 'active_workout', value: {} }] }))
        .success,
    ).toBe(false);
    expect(
      backupSchema.safeParse(withTables({ weekSchedule: [{ weekday: 9, profileId: 'office' }] }))
        .success,
    ).toBe(false);
  });

  it('only accepts media from the app storage and web links', () => {
    const override = (patch: object) =>
      withTables({ exerciseOverride: [{ exerciseId: 'x', ...patch }] });
    const ok = 'file:///data/user/0/com.clementagil.repquest/files/user-media/x-1.jpg';
    expect(backupSchema.safeParse(override({ imageUri: ok })).success).toBe(true);
    expect(
      backupSchema.safeParse(override({ imageUri: 'file:///sdcard/secret.jpg' })).success,
    ).toBe(false);
    expect(
      backupSchema.safeParse(override({ imageUri: 'file:///a/../user-media/x.jpg' })).success,
    ).toBe(false);
    expect(backupSchema.safeParse(override({ videoUrl: 'javascript:alert(1)' })).success).toBe(
      false,
    );
    expect(backupSchema.safeParse(override({ videoUrl: 'https://youtu.be/x' })).success).toBe(true);
  });
});
