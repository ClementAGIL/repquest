import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';

/** Shown when the database cannot be opened or migrated; the app cannot run safely. */
export function StartupError({ error }: { error: Error }) {
  return (
    <Screen title="Something went wrong">
      <Card>
        <AppText>RepQuest could not prepare its local database.</AppText>
        <AppText tone="muted" variant="caption">
          {error.message}
        </AppText>
      </Card>
    </Screen>
  );
}
