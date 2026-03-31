import { StatusBarStyle } from 'react-native';

export const Colors = {
  background: {
    primary: '#F8FBFF',
    secondary: '#FFFFFF',
    tertiary: '#EAF4FF',
    card: '#FFFFFF',
    input: '#F6F9FF',
    disabled: '#D7E3F2',
  },

  primary: '#F97316',
  primaryLight: '#FB923C',
  primaryDark: '#C2410C',

  accent: {
    red: '#DC2626',
    amber: '#F59E0B',
    safe: '#0EA5A3',
  },

  disaster: {
    rendah: '#0EA5A3',
    sedang: '#F59E0B',
    tinggi: '#F97316',
    kritis: '#DC2626',
  },

  status: {
    info: '#0284C7',
    success: '#16A34A',
    warning: '#F59E0B',
    error: '#DC2626',
    draft: '#64748B',
  },

  text: {
    primary: '#0F172A',
    secondary: '#334155',
    tertiary: '#64748B',
    inverse: '#FFFFFF',
    error: '#B91C1C',
    success: '#166534',
  },

  border: {
    light: '#E2E8F0',
    default: '#CBD5E1',
    dark: '#94A3B8',
    focus: '#0284C7',
    error: '#DC2626',
  },

  overlay: {
    dark: 'rgba(15, 23, 42, 0.55)',
    medium: 'rgba(15, 23, 42, 0.35)',
    light: 'rgba(15, 23, 42, 0.15)',
  },

  shadow: {
    glow: 'rgba(249, 115, 22, 0.25)',
    default: 'rgba(15, 23, 42, 0.12)',
  },
} as const;

export const Gradients = {
  hero: ['#F97316', '#0284C7'] as [string, string],
  danger: ['#DC2626', '#B91C1C'] as [string, string],
  warning: ['#F59E0B', '#FB923C'] as [string, string],
  card: ['#FFFFFF', '#F1F5F9'] as [string, string],
  button: ['#F97316', '#EA580C'] as [string, string],
};

export const Typography = {
  fontFamily: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semibold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },

  fontSize: {
    xs: 10,
    sm: 12,
    base: 14,
    lg: 16,
    xl: 18,
    '2xl': 20,
    '3xl': 24,
    '4xl': 30,
    '5xl': 36,
  },

  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
} as const;

export const BorderRadius = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
} as const;

export const Layout = {
  screenPadding: {
    horizontal: Spacing.lg,
    vertical: Spacing.lg,
  },
  headerHeight: 56,
  tabBarHeight: 64,
  buttonHeight: {
    small: 36,
    medium: 48,
    large: 56,
  },
  inputHeight: 52,
} as const;

export const StatusBarConfig = {
  style: 'dark-content' as StatusBarStyle,
  backgroundColor: Colors.background.primary,
  hidden: false,
} as const;

export const ZIndex = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
} as const;

export const Theme = {
  Colors,
  Gradients,
  Typography,
  Spacing,
  BorderRadius,
  Layout,
  StatusBarConfig,
  ZIndex,
  dark: false,
} as const;
