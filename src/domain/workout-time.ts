/**
 * Effective workout time: effort + rest, pauses and waiting excluded. Stored as an accumulated
 * duration plus the timestamp the current counting period started at, so it survives app kills.
 */
export interface EffectiveClock {
  accumulatedMs: number;
  /** Start of the current counting period; null while not counting. */
  activeSince: number | null;
}

export function effectiveMs(clock: EffectiveClock, now: number): number {
  const running = clock.activeSince === null ? 0 : Math.max(0, now - clock.activeSince);
  return clock.accumulatedMs + running;
}

/** Starts counting at `now` (no-op when already counting). */
export function activeAt(clock: EffectiveClock, now: number): EffectiveClock {
  return clock.activeSince === null ? { ...clock, activeSince: now } : clock;
}

/** Stops counting at `now`, banking the running period. */
export function stopEffective(clock: EffectiveClock, now: number): EffectiveClock {
  return { accumulatedMs: effectiveMs(clock, now), activeSince: null };
}
