/** Brand-specific steps that keep reminders on time (F7, Reminder health). */
export function phoneGuide(brand: string): string[] {
  const b = brand.toLowerCase();
  if (['xiaomi', 'redmi', 'poco'].includes(b)) {
    return [
      'Settings › Apps › Manage apps › RepQuest › Autostart: on.',
      'Same page › Battery saver: No restrictions.',
      'Recent apps: pull RepQuest down to lock it, so it is not cleared.',
    ];
  }
  if (b === 'samsung') {
    return [
      'Settings › Battery › Background usage limits: remove RepQuest from sleeping apps.',
      'Add RepQuest to Never sleeping apps.',
    ];
  }
  if (['huawei', 'honor'].includes(b)) {
    return ['Settings › Battery › App launch › RepQuest: manage manually, allow all three.'];
  }
  if (['oneplus', 'oppo', 'realme'].includes(b)) {
    return ['Settings › Battery › RepQuest: allow background activity, do not optimise.'];
  }
  return ['Keep battery optimisation off for RepQuest (row above).'];
}
