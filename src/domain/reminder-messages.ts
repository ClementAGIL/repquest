/**
 * F7: reminder texts. Kind but backed by the user's own numbers; more insistent on critical days.
 * Variants are picked deterministically from the slot so a reschedule keeps the same text.
 */
import { hashString } from './random';

export interface MessageContext {
  streak: number;
  totalSessions: number;
  /** Pre-formatted progress facts, e.g. "+4 kg on bench press since day one". */
  gains: readonly string[];
}

/** How many days in a row were missed before the reminder's day (assuming no session until then). */
export type DayStatus = { missedBefore: number };

export interface MessageText {
  title: string;
  body: string;
}

const pick = <T>(options: readonly T[], key: string): T =>
  options[hashString(key) % options.length]!;

export function reminderMessage(
  ctx: MessageContext,
  status: DayStatus,
  key: string,
  personalised: boolean,
): MessageText {
  if (!personalised) return { title: 'RepQuest', body: 'Time for your 5 minutes. Tap to start.' };
  if (status.missedBefore === 1 && ctx.streak > 0) {
    return {
      title: `Save your ${ctx.streak}-day streak`,
      body: pick(
        [
          'Yesterday was a joker day. One minute today keeps the streak alive.',
          "Just 1 set counts today. Don't let two days in a row slip.",
        ],
        key,
      ),
    };
  }
  if (status.missedBefore >= 2) {
    return {
      title: 'Fresh start',
      body: pick(
        [
          `${status.missedBefore} days off. 5 minutes today?`,
          'A new streak starts with one set. 5 minutes is enough.',
        ],
        key,
      ),
    };
  }
  const facts = [
    ctx.streak > 1 ? `${ctx.streak} days in a row, don't stop now.` : null,
    ctx.totalSessions > 0
      ? `${ctx.totalSessions} sessions done so far. 5 minutes for the next one.`
      : null,
    ...ctx.gains.map((g) => `${g}. Keep it going today.`),
  ].filter((f): f is string => f !== null);
  return {
    title: 'Your 5 minutes',
    body: facts.length > 0 ? pick(facts, key) : '5 minutes today is all it takes.',
  };
}

export function followUpMessage(status: DayStatus): MessageText {
  return {
    title: 'Still there?',
    body:
      status.missedBefore === 1
        ? 'Your streak needs just 1 set today.'
        : 'Even 1 minute counts. Tap for just 1 set.',
  };
}

export const commitmentMessage = (): MessageText => ({
  title: 'What time tomorrow?',
  body: 'Pick your time for tomorrow’s 5 minutes.',
});

export const prepMessage = (prep: string | null): MessageText => ({
  title: 'Get ready',
  body: prep ? `Get your gear out: ${prep}` : 'Your session starts in 10 minutes.',
});

export const weeklyReviewMessage = (): MessageText => ({
  title: 'Your week in RepQuest',
  body: 'See what you did this week and what goes up next.',
});
