import { AppText } from '@/components/app-text';

type Props = { title: string; hint?: string };

export function SectionHeader({ title, hint }: Props) {
  return (
    <>
      <AppText variant="heading" accessibilityRole="header">
        {title}
      </AppText>
      {hint ? <AppText tone="muted">{hint}</AppText> : null}
    </>
  );
}
