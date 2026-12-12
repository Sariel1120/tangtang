import { useColorScheme } from 'react-native';

const light = {
  bg: '#F6F4EE',
  card: '#FFFFFF',
  text: '#16211C',
  sub: '#6B766F',
  line: '#E4E0D5',
  accent: '#1F7A5C',
  accentSoft: '#DDEFE7',
  onAccent: '#FFFFFF',
  warn: '#B4531A',
  warnSoft: '#FBE7D6',
};

const dark: typeof light = {
  bg: '#0F1512',
  card: '#19221D',
  text: '#EEF3EF',
  sub: '#94A39A',
  line: '#2A3630',
  accent: '#4CC79B',
  accentSoft: '#1B3A2E',
  onAccent: '#08130E',
  warn: '#F2A05E',
  warnSoft: '#3D2714',
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 10, md: 16, lg: 22 } as const;
