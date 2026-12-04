import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Checkbox } from '@/components/checkbox';
import type { WorkoutEvent, WorkoutState } from '@/domain/workout-machine';
import { colors, minTouchTarget, radius, spacing } from '@/theme';

import { EditSetDialog } from './edit-set-dialog';
import type { WorkoutContext } from './use-workout-context';

type Props = { state: WorkoutState; ctx: WorkoutContext; send: (e: WorkoutEvent) => void };

/** Every exercise of the session with one box per set (tap: check, long press: correct it). */
export function Overview({ state, ctx, send }: Props) {
  const [editing, setEditing] = useState<number | null>(null);
  const groups = groupSteps(state);
  return (
    <View style={styles.list}>
      {groups.map(({ key, itemIndex, exerciseId, indexes }) => (
        <Fragment key={key}>
          <AppText
            variant="bodyStrong"
            tone={state.skippedItems.includes(itemIndex) ? 'muted' : 'default'}
          >
            {ctx.nameOf(exerciseId)}
          </AppText>
          <View style={styles.boxes}>
            {indexes.map((i, n) => {
              const done = state.records[i]!.done;
              const current = i === state.cursor;
              return (
                <Pressable
                  key={i}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  accessibilityLabel={`${ctx.nameOf(exerciseId)}, set ${n + 1}`}
                  accessibilityHint="Long press to correct reps or load"
                  onPress={() => send({ type: 'TOGGLE_SET', index: i, now: Date.now() })}
                  onLongPress={() => setEditing(i)}
                  style={[styles.box, current && styles.current]}
                >
                  <Checkbox checked={done} />
                </Pressable>
              );
            })}
          </View>
        </Fragment>
      ))}
      {editing !== null ? (
        <EditSetDialog
          state={state}
          index={editing}
          onSave={(patch) => send({ type: 'EDIT_SET', index: editing, patch })}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </View>
  );
}

function groupSteps(state: WorkoutState) {
  const groups = new Map<
    string,
    { key: string; itemIndex: number; exerciseId: string; indexes: number[] }
  >();
  state.steps.forEach((s, i) => {
    const key = `${s.itemIndex}:${s.exerciseId}`;
    const g = groups.get(key) ?? {
      key,
      itemIndex: s.itemIndex,
      exerciseId: s.exerciseId,
      indexes: [],
    };
    g.indexes.push(i);
    groups.set(key, g);
  });
  return [...groups.values()];
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  boxes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  box: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  current: { backgroundColor: colors.surfaceRaised },
});
