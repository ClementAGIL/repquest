import { onTableChange } from './table-changes';

let mockEmit: (e: { tableName: string }) => void = () => {};
jest.mock('expo-sqlite', () => ({
  addDatabaseChangeListener: (fn: (e: { tableName: string }) => void) => {
    mockEmit = fn;
    return { remove: () => {} };
  },
}));

describe('onTableChange', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('notifies once per table for a burst of row changes', () => {
    const exercise = jest.fn();
    const keyValue = jest.fn();
    const stopExercise = onTableChange('exercise', exercise);
    onTableChange('key_value', keyValue);
    for (let i = 0; i < 2000; i++) mockEmit({ tableName: 'exercise' });
    mockEmit({ tableName: 'key_value' });
    mockEmit({ tableName: 'session' });
    expect(exercise).not.toHaveBeenCalled();
    jest.advanceTimersByTime(50);
    expect(exercise).toHaveBeenCalledTimes(1);
    expect(keyValue).toHaveBeenCalledTimes(1);

    stopExercise();
    mockEmit({ tableName: 'exercise' });
    jest.advanceTimersByTime(50);
    expect(exercise).toHaveBeenCalledTimes(1);
  });
});
