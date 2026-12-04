import { EquipmentChecklist } from '@/components/equipment-checklist';
import { Screen } from '@/components/screen';

export function EquipmentSettings() {
  return (
    <Screen underHeader>
      <EquipmentChecklist />
    </Screen>
  );
}
