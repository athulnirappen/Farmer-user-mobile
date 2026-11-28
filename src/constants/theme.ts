export const Colors = {
  light: {
    text: '#14211A',
    textSecondary: '#5F6B63',
    background: '#F0F9F2',
    surface: '#FFFFFF',
    backgroundElement: '#E6ECE6',
    border: '#E1E9E2',
    primary: '#0B3320',
    primarySoft: '#E3ECE3',
    onPrimary: '#FFFFFF',
    onHero: '#FFFFFF',
    onHeroMuted: '#C6D6C9',
    accent: '#7D5C1E',
    accentBright: '#E3C07A',
    accentSoft: '#F6EBD3',
    danger: '#A8322A',
    dangerSoft: '#F9E7E3',
    warning: '#8F5C0B',
    warningSoft: '#FBE9CC',
    heroStart: '#0B2E1E',
    heroEnd: '#1F5A40',
    shadow: '0px 6px 20px rgba(11, 51, 32, 0.07)',
    buttonShadow: '0px 8px 18px rgba(11, 51, 32, 0.24)',
  },
  dark: {
    text: '#F3F1E9',
    textSecondary: '#A8B0A5',
    background: '#0F1512',
    surface: '#19211C',
    backgroundElement: '#232C26',
    border: '#2C362F',
    primary: '#9AD0AE',
    primarySoft: '#21352A',
    onPrimary: '#0E1C14',
    onHero: '#FFFFFF',
    onHeroMuted: '#C6D6C9',
    accent: '#D9B872',
    accentBright: '#D9B872',
    accentSoft: '#352C1B',
    danger: '#F2A29B',
    dangerSoft: '#40201D',
    warning: '#F0B86A',
    warningSoft: '#3D2C14',
    heroStart: '#0C2219',
    heroEnd: '#1A4A36',
    shadow: '0px 8px 24px rgba(0, 0, 0, 0.3)',
    buttonShadow: '0px 8px 18px rgba(0, 0, 0, 0.3)',
  },
} as const;

// Android can't pick a weight from a custom family, so each weight is its own family
export const Fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_500Medium_Italic',
  body: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
} as const;

// Screens write the sizes they were designed at; this trims them for real phones.
// Big headings lose the most, body text a little, and small labels stay readable.
const fontFactor = (size: number) => {
  if (size >= 24) return 0.8;
  if (size >= 18) return 0.88;
  if (size >= 14) return 0.93;
  return 1;
};

export const scaleFont = (size: number) => Math.round(size * fontFactor(size));

// How far the phone's "larger text" setting may enlarge the app's text
export const MAX_FONT_SCALE = 1.3;

export const Spacing = {
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
} as const;

export const Radius = {
  small: 12,
  medium: 16,
  large: 20,
  round: 999,
} as const;
