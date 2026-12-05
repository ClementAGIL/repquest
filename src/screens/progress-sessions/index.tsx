import { useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { Screen } from '@/components/screen';
import { SessionRow } from '@/components/session-row';
import { db } from '@/db/client';
import { sessionList } from '@/db/session-history-repository';
import { openSession } from '@/screens/progress/recent-sessions';
import { spacing } from '@/theme';

/** Every session, newest first. */
export function ProgressSessionsScreen() {
  const [sessions] = useState(() => sessionList(db));
  return (
    <Screen underHeader scroll={false}>
      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => <SessionRow s={item} onPress={() => openSession(item.id)} />}
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
});
