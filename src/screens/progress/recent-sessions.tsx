import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ListRow } from '@/components/list-row';
import { SectionHeader } from '@/components/section-header';
import { SessionRow } from '@/components/session-row';
import type { SessionSummary } from '@/db/session-history-repository';
import { spacing } from '@/theme';

export const RECENT_SESSIONS = 5;

export const openSession = (id: string) =>
  router.push({ pathname: '/progress/session/[id]', params: { id } });

/** The latest sessions; `sessions` holds one more when there are older ones. */
export function RecentSessions({ sessions }: { sessions: readonly SessionSummary[] }) {
  return (
    <Card style={styles.card}>
      <SectionHeader title="Sessions" hint="What you did, session by session." />
      {sessions.length === 0 ? (
        <AppText tone="muted">Your first session will show up here.</AppText>
      ) : (
        sessions
          .slice(0, RECENT_SESSIONS)
          .map((s) => <SessionRow key={s.id} s={s} onPress={() => openSession(s.id)} />)
      )}
      {sessions.length > RECENT_SESSIONS ? (
        <ListRow title="All sessions" onPress={() => router.push('/progress/sessions')} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
