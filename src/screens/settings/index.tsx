import { router, type Href } from 'expo-router';

import { Card } from '@/components/card';
import { ComingSoon } from '@/components/coming-soon';
import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { useStoredValue } from '@/hooks/use-stored-value';
import type { LibraryInfo } from '@/db/catalog-repository';

const LINKS: { title: string; subtitle: string; href: Href }[] = [
  {
    title: 'Workout',
    subtitle: 'Daily minimum, session length, rests, sounds',
    href: '/settings/workout',
  },
  { title: 'Equipment', subtitle: 'What you own at home', href: '/settings/equipment' },
  {
    title: 'Weights and plates',
    subtitle: 'Empty bars, fixed sets, plates',
    href: '/settings/weights',
  },
  { title: 'Reminders', subtitle: 'Times per day and your week', href: '/settings/reminders' },
  {
    title: 'Reminder health',
    subtitle: 'Check that reminders arrive on time',
    href: '/settings/reminder-health',
  },
];

export function SettingsScreen() {
  const library = useStoredValue<LibraryInfo>('library_info');
  return (
    <Screen title="Settings">
      <Card>
        {LINKS.map((l) => (
          <ListRow
            key={l.title}
            title={l.title}
            subtitle={l.subtitle}
            onPress={() => router.push(l.href)}
          />
        ))}
        <ListRow
          title="Exercise library"
          subtitle={
            library ? `${library.exerciseCount} exercises · ${library.version}` : 'Starter library'
          }
          onPress={() => router.push('/settings/library')}
        />
        {__DEV__ ? (
          <ListRow
            title="Developer"
            subtitle="Restart the onboarding, replay the splash"
            onPress={() => router.push('/settings/developer')}
          />
        ) : null}
      </Card>
      <ComingSoon feature="Backup and Health Connect" step={6} />
    </Screen>
  );
}
