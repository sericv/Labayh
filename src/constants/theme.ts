/**
 * Labayh — Pure White App Store Design System
 */

import '@/global.css';

import { Platform } from 'react-native';

const LightPalette = {
  text: '#0F172A',
  background: '#F6F8FC',
  surface: '#FFFFFF',
  backgroundElement: '#F1F4F9',
  backgroundSelected: '#E6EEFF',
  textSecondary: '#64748B',
  border: '#E7ECF4',
  accent: '#1D6BFF',
  accentSoft: '#EEF4FF',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',
  success: '#16A34A',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  white: '#FFFFFF',
} as const;

export const Colors = {
  light: LightPalette,
  dark: LightPalette,
} as const;

export type ThemeColor = keyof typeof LightPalette;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const CardShadow = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.055,
    shadowRadius: 16,
  },
  android: {
    elevation: 2,
  },
  default: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.055,
    shadowRadius: 16,
  },
});

export const BottomTabInset = Platform.select({ ios: 56, android: 80 }) ?? 0;
export const MaxContentWidth = 720;
