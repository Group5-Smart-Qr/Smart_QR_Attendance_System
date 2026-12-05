// ============================================================
// GROUP 5 – Smart QR Attendance System
// Hallmark Design System: Dose (Warm Morning Paper + Green-Black Ink)
// Typography: Schibsted Grotesk (700) · Instrument Sans (400/500) · DM Mono (400/500)
// ============================================================

import { Platform } from 'react-native';

export const FontFamily = {
  display: 'SchibstedGrotesk_700Bold',
  body: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  mono: 'DMMono_400Regular',
  monoMedium: 'DMMono_500Medium',
} as const;

export const Colors = {
  // Primary & Accent Palette (Dose: chromatic-green 160)
  leafGreen: '#1E6F4E',
  darkGreen: '#15251E',
  midGreen: '#16533A',
  lightGreen: '#E9F4EE',
  mintSoft: '#C6E8D8',
  olive: '#4E6359',

  // Paper & Sheet Surfaces (warm morning paper + tinted plastic wells)
  beige: '#F8F5EE',
  creamWhite: '#EFF6F1',
  paperWell: '#E4EFE8',
  white: '#FDFCF9',

  // Ink & Rules
  textPrimary: '#15251E',
  textSecondary: '#35493F',
  textMuted: '#5D7267',
  rule: '#D5DFD9',

  // Semantic Attendance Statuses
  present: '#1E6F4E',
  presentBg: '#E4F2EB',
  late: '#A15A07',
  lateBg: '#FDF2DC',
  absent: '#B3261E',
  absentBg: '#FCEBE9',

  // UI & Overlays
  shadow: 'rgba(21, 37, 30, 0.06)',
  border: '#D5DFD9',
  overlay: 'rgba(21, 37, 30, 0.48)',
} as const;

export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  hero: 34,
} as const;

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 999,
} as const;

export const Spacing = {
  // Semantic 4pt/8pt scale
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  // Legacy keys (preserved for template compatibility)
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: FontFamily.body,
    serif: 'ui-serif',
    rounded: FontFamily.display,
    mono: FontFamily.mono,
  },
  default: {
    sans: FontFamily.body,
    serif: 'serif',
    rounded: FontFamily.display,
    mono: FontFamily.mono,
  },
  web: {
    sans: FontFamily.body,
    serif: 'serif',
    rounded: FontFamily.display,
    mono: FontFamily.mono,
  },
})!;

// Legacy light/dark Colors used by ThemedView, ThemedText, etc.
export const LegacyColors = {
  light: {
    text: Colors.textPrimary,
    background: Colors.beige,
    backgroundElement: Colors.lightGreen,
    backgroundSelected: Colors.mintSoft,
    textSecondary: Colors.olive,
  },
  dark: {
    text: '#F2F6F3',
    background: '#111C17',
    backgroundElement: '#1B2B24',
    backgroundSelected: '#263D33',
    textSecondary: '#9EB3A7',
  },
} as const;

export type ThemeColor = keyof typeof LegacyColors.light & keyof typeof LegacyColors.dark;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

// Moulded surface elevation (hairline or subtle lift, never border + heavy blur together)
export const Shadow = {
  card: {
    shadowColor: '#15251E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  button: {
    shadowColor: '#16533A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 0,
    elevation: 2,
  },
} as const;
