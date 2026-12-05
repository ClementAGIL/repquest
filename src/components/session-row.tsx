import { ListRow } from '@/components/list-row';
import type { SessionSummary } from '@/db/session-history-repository';
import { DAY_TYPE_LABEL } from '@/domain/rotation';
import { dayDate } from '@/utils/session-labels';

/** "Push · chest, shoulders, triceps" / "Sat 5 Dec · 18 min · 3 exercises · validated". */
export function SessionRow({ s, onPress }: { s: SessionSummary; onPress: () => void }) {
  const kind = s.minimal ? ' (minimum)' : s.bonus ? ' (bonus)' : '';
  const minutes = Math.max(1, Math.round(s.effectiveSeconds / 60));
  const parts = [
    dayDate(s.date),
    `${minutes} min`,
    `${s.exercises} exercise${s.exercises === 1 ? '' : 's'}`,
    s.validated ? 'validated' : null,
  ];
  return (
    <ListRow
      title={`${DAY_TYPE_LABEL[s.dayType]}${kind}`}
      subtitle={parts.filter(Boolean).join(' · ')}
      onPress={onPress}
    />
  );
}
