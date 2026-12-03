export const APP_NAME = 'Word Hunt';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Palette {
  bg: string;
  screen: string;
  panel: string;
  panelLight: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  accentDark: string;
  good: string;
  goodDark: string;
  danger: string;
  dark: string;
  board: string;
  boardLine: string;
  exterior: string;
  isDark: boolean;
}

const light: Palette = {
  bg: '#B9DDE1',
  screen: '#F3F8F8',
  panel: '#FFFFFF',
  panelLight: '#F0F4F5',
  line: '#C8D5D8',
  text: '#243249',
  muted: '#6F7F92',
  accent: '#30BAF3',
  accentDark: '#168FC8',
  good: '#32B98A',
  goodDark: '#267B60',
  danger: '#E9537F',
  dark: '#10202C',
  board: '#FFFFFF',
  boardLine: '#C8D1D8',
  exterior: '#D5E9EB',
  isDark: false,
};

const dark: Palette = {
  bg: '#101B26',
  screen: '#17232F',
  panel: '#263543',
  panelLight: '#202F3D',
  line: '#3A4D5B',
  text: '#EDF7F8',
  muted: '#9FB0BC',
  accent: '#30BAF3',
  accentDark: '#168FC8',
  good: '#32B98A',
  goodDark: '#267B60',
  danger: '#E9537F',
  dark: '#10202C',
  board: '#283042',
  boardLine: '#48576B',
  exterior: '#101B26',
  isDark: true,
};

export function paletteFor(mode: ThemeMode, systemScheme: 'light' | 'dark' | null): Palette {
  return mode === 'dark' || (mode === 'system' && systemScheme === 'dark') ? dark : light;
}
