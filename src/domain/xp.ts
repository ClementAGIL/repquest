/**
 * F6: experience points and levels.
 * XP = 10 per effective minute + 50 per validated full day + a streak bonus (5 × streak, capped
 * at 30 days). A minimum version earns minute XP only, never the full-day bonus.
 * Level L is reached at 75 × (L − 1) × L XP (level 2 at 150, level 10 at 6 750).
 */
export const XP_PER_MINUTE = 10;
export const XP_FULL_DAY = 50;
export const XP_STREAK_STEP = 5;
export const XP_STREAK_CAP_DAYS = 30;
const LEVEL_FACTOR = 75;

export interface SessionXpInput {
  effectiveSeconds: number;
  /** The session validated the day for the first time (not a bonus session, not minimal). */
  validatedFullDay: boolean;
  /** Streak length after this session. */
  streak: number;
}

export function sessionXp({ effectiveSeconds, validatedFullDay, streak }: SessionXpInput): number {
  const minutes = Math.floor(Math.max(0, effectiveSeconds) / 60);
  const dayBonus = validatedFullDay
    ? XP_FULL_DAY + XP_STREAK_STEP * Math.min(Math.max(0, streak), XP_STREAK_CAP_DAYS)
    : 0;
  return minutes * XP_PER_MINUTE + dayBonus;
}

export const xpForLevel = (level: number) => LEVEL_FACTOR * (level - 1) * level;

export interface LevelProgress {
  level: number;
  /** XP earned inside the current level. */
  intoLevel: number;
  /** XP needed to go from the current level to the next. */
  levelSpan: number;
}

export function levelFromXp(totalXp: number): LevelProgress {
  const xp = Math.max(0, totalXp);
  // Solve 75·L·(L−1) ≤ xp for the largest integer L.
  let level = Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * xp) / LEVEL_FACTOR)) / 2));
  while (xpForLevel(level + 1) <= xp) level += 1;
  while (level > 1 && xpForLevel(level) > xp) level -= 1;
  return {
    level,
    intoLevel: xp - xpForLevel(level),
    levelSpan: xpForLevel(level + 1) - xpForLevel(level),
  };
}
