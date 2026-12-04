/**
 * Design tokens. The palette comes from the app icon (see README "Visual identity").
 * Screens and components must read colors, spacing and fonts from here, never hardcode them.
 */
export const colors = {
  background: '#16181D',
  surface: '#2A2E36',
  surfaceRaised: '#323844',
  accent: '#FF6B2C',
  accentPressed: '#D9531E',
  onAccent: '#16181D',
  steel: '#C9CED6',
  steelDark: '#8A909A',
  text: '#EEF0F3',
  textMuted: '#9AA1AC',
  border: '#323844',
  success: '#4CC38A',
  danger: '#FF5C5C',
  /** Behind dialogs. */
  scrim: 'rgba(22, 24, 29, 0.85)',
} as const;

/**
 * Charts on the card surface. The calendar is an ordinal one-hue ramp (joker < minimum < full),
 * checked with the dataviz validator against `colors.surface` (monotone, light end ≥ 2:1).
 */
export const chartColors = {
  full: '#FF7A40',
  minimum: '#C25A28',
  joker: '#84503A',
  missed: colors.surfaceRaised,
  series: '#FF7A40',
  grid: colors.border,
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Font family names registered by `useAppFonts`. */
export const fontFamily = {
  display: 'BarlowCondensed_700Bold',
  displaySemi: 'BarlowCondensed_600SemiBold',
  body: 'Barlow_400Regular',
  bodyMedium: 'Barlow_500Medium',
  bodySemi: 'Barlow_600SemiBold',
} as const;

export const typography = {
  timer: { fontFamily: fontFamily.display, fontSize: 96, lineHeight: 104 },
  hero: { fontFamily: fontFamily.display, fontSize: 40, lineHeight: 44 },
  title: { fontFamily: fontFamily.display, fontSize: 32, lineHeight: 36 },
  heading: { fontFamily: fontFamily.displaySemi, fontSize: 22, lineHeight: 26 },
  body: { fontFamily: fontFamily.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fontFamily.bodySemi, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fontFamily.bodyMedium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.body, fontSize: 13, lineHeight: 18 },
} as const;

export type TypographyVariant = keyof typeof typography;

/** Minimum touch target (Android guideline 48 dp). */
export const minTouchTarget = 48;
