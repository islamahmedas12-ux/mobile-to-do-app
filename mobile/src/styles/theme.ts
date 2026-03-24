import { MD3DarkTheme } from 'react-native-paper';

export const colors = {
  // Zinc colors (dark theme base)
  zinc: {
    50: '#fafafa',
    100: '#f4f4f5',
    200: '#e4e4e7',
    300: '#d4d4d8',
    400: '#a1a1aa',
    500: '#71717a',
    600: '#52525b',
    700: '#3f3f46',
    800: '#27272a',
    900: '#18181b',
    950: '#09090b',
  },
  // Indigo colors (accent)
  indigo: {
    50: '#eef2ff',
    100: '#e0e7ff',
    200: '#c7d2fe',
    300: '#a5b4fc',
    400: '#818cf8',
    500: '#6366f1',
    600: '#4f46e5',
    700: '#4338ca',
    800: '#3730a3',
    900: '#312e81',
    950: '#1e1b4b',
  },
  // Status colors
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.indigo[500],
    primaryContainer: colors.indigo[900],
    onPrimary: colors.zinc[50],
    onPrimaryContainer: colors.indigo[200],

    secondary: colors.zinc[400],
    secondaryContainer: colors.zinc[800],
    onSecondary: colors.zinc[50],
    onSecondaryContainer: colors.zinc[200],

    tertiary: colors.indigo[300],
    tertiaryContainer: colors.indigo[800],
    onTertiary: colors.zinc[900],
    onTertiaryContainer: colors.indigo[100],

    error: colors.error,
    errorContainer: '#7f1d1d',
    onError: colors.zinc[50],
    onErrorContainer: '#fecaca',

    background: colors.zinc[900],
    onBackground: colors.zinc[50],

    surface: colors.zinc[800],
    surfaceVariant: colors.zinc[700],
    surfaceContainer: colors.zinc[800],
    surfaceContainerHigh: colors.zinc[700],
    onSurface: colors.zinc[100],
    onSurfaceVariant: colors.zinc[400],

    outline: colors.zinc[600],
    outlineVariant: colors.zinc[700],

    elevation: {
      level0: 'transparent',
      level1: colors.zinc[800],
      level2: colors.zinc[700],
      level3: colors.zinc[600],
      level4: colors.zinc[500],
      level5: colors.zinc[400],
    },
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  fontWeights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    elevation: 8,
  },
};