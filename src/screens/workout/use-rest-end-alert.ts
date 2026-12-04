import { useEffect } from 'react';

import type { WorkoutState } from '@/domain/workout-machine';
import { cancelRestEnd, scheduleRestEnd } from '@/services/notifications';

/**
 * Safety net for a rest that ends while the app is in the background: a notification is scheduled
 * for the end of every rest and cancelled when the phase changes (hidden while the app is open).
 */
export function useRestEndAlert(state: WorkoutState | null, nextName: string | null): void {
  const phase = state?.phase;
  const endsAt = state?.endsAt ?? null;
  useEffect(() => {
    if ((phase !== 'rest' && phase !== 'transition') || endsAt === null) return;
    const body = nextName ? `Next: ${nextName}. Tap to start.` : 'Tap to start the next set.';
    void scheduleRestEnd(endsAt, body);
    return () => void cancelRestEnd();
  }, [phase, endsAt, nextName]);
}
