import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';

type Props = { feature: string; step: number };

/** Temporary placeholder for screens delivered in a later step of the plan. */
export function ComingSoon({ feature, step }: Props) {
  return (
    <Card>
      <AppText variant="bodyStrong">{feature}</AppText>
      <AppText tone="muted">Arrives in delivery step {step}.</AppText>
    </Card>
  );
}
