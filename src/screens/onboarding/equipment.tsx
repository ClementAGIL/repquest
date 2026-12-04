import { router } from 'expo-router';

import { EquipmentChecklist } from '@/components/equipment-checklist';
import { db } from '@/db/client';
import { equipmentQuery } from '@/db/equipment-repository';
import { EQUIPMENT_BY_ID } from '@/domain/equipment';

import { OnboardingFrame } from './onboarding-frame';
import { stepHref } from './steps';

/** True when some owned equipment has weights to enter (empty bar, fixed set). */
function hasWeightsToEnter(): boolean {
  return equipmentQuery(db)
    .all()
    .some((r) => {
      const group = EQUIPMENT_BY_ID.get(r.id)?.group;
      return r.owned && (group === 'loadable' || group === 'fixed');
    });
}

export function EquipmentStep() {
  const next = () => router.push(stepHref(hasWeightsToEnter() ? 'weights' : 'exercises'));
  return (
    <OnboardingFrame
      step="equipment"
      title="Your equipment"
      intro="Tick what you have at home. The program only uses what is ticked; you can change it later in Settings."
      onNext={next}
    >
      <EquipmentChecklist />
    </OnboardingFrame>
  );
}
