import type {
  Theme,
  Shadows,
  PaletteOptions,
  TypographyVariantsOptions,
} from '@mui/material/styles';

import { alpha, createTheme } from '@mui/material/styles';

// ----------------------------------------------------------------------
// Values mirror the claims console theme (Minimals) so the viewer looks the same.

const grey = {
  50: '#FCFDFD',
  100: '#F9FAFB',
  200: '#F4F6F8',
  300: '#DFE3E8',
  400: '#C4CDD5',
  500: '#919EAB',
  600: '#637381',
  700: '#454F5B',
  800: '#1C252E',
  900: '#141A21',
};

const color = (
  lighter: string,
  light: string,
  main: string,
  dark: string,
  darker: string,
  contrastText = '#FFFFFF'
) => ({
  lighter,
  light,
  main,
  dark,
  darker,
  contrastText,
});

const base = {
  primary: color('#C8FAD6', '#5BE49B', '#00A76F', '#007867', '#004B50'),
  secondary: color('#EFD6FF', '#C684FF', '#8E33FF', '#5119B7', '#27097A'),
  info: color('#CAFDF5', '#61F3F3', '#00B8D9', '#006C9C', '#003768'),
  success: color('#D3FCD2', '#77ED8B', '#22C55E', '#118D57', '#065E49'),
  warning: color('#FFF5CC', '#FFD666', '#FFAB00', '#B76E00', '#7A4100', '#1C252E'),
  error: color('#FFE9D5', '#FFAC82', '#FF5630', '#B71D18', '#7A0916'),
};

export function createPalette(mode: 'light' | 'dark'): PaletteOptions {
  const dark = mode === 'dark';
  const g = alpha(grey[500], 1);
  return {
    mode,
    ...base,
    grey,
    common: { black: '#000000', white: '#FFFFFF' },
    divider: alpha(g, 0.2),
    text: dark
      ? { primary: '#FFFFFF', secondary: grey[500], disabled: grey[600] }
      : { primary: grey[800], secondary: grey[600], disabled: grey[500] },
    background: dark
      ? { paper: grey[800], default: grey[900], neutral: '#28323D' }
      : { paper: '#FFFFFF', default: '#FFFFFF', neutral: grey[200] },
    action: {
      hover: alpha(g, 0.08),
      selected: alpha(g, 0.16),
      focus: alpha(g, 0.24),
      disabled: alpha(g, 0.8),
      disabledBackground: alpha(g, 0.24),
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
      active: dark ? grey[500] : grey[600],
    },
  } as PaletteOptions;
}

// ----------------------------------------------------------------------

const rem = (px: number) => `${px / 16}rem`;
const primaryFont =
  "'Public Sans Variable', 'Public Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";
const secondaryFont = "'Barlow', 'Public Sans Variable', system-ui, sans-serif";
const bp = createTheme().breakpoints;
const responsive = (o: Partial<Record<'sm' | 'md' | 'lg', number>>) =>
  Object.fromEntries(
    Object.entries(o).map(([k, v]) => [bp.up(k as 'sm'), { fontSize: rem(v as number) }])
  );

export const typography: TypographyVariantsOptions = {
  fontFamily: primaryFont,
  fontSecondaryFamily: secondaryFont,
  fontWeightLight: '300',
  fontWeightRegular: '400',
  fontWeightMedium: '500',
  fontWeightSemiBold: '600',
  fontWeightBold: '700',
  h1: {
    fontFamily: secondaryFont,
    fontWeight: 800,
    lineHeight: 80 / 64,
    fontSize: rem(40),
    ...responsive({ sm: 52, md: 58, lg: 64 }),
  },
  h2: {
    fontFamily: secondaryFont,
    fontWeight: 800,
    lineHeight: 64 / 48,
    fontSize: rem(32),
    ...responsive({ sm: 40, md: 44, lg: 48 }),
  },
  h3: {
    fontFamily: secondaryFont,
    fontWeight: 700,
    lineHeight: 1.5,
    fontSize: rem(24),
    ...responsive({ sm: 26, md: 30, lg: 32 }),
  },
  h4: { fontWeight: 700, lineHeight: 1.5, fontSize: rem(20), ...responsive({ md: 24 }) },
  h5: { fontWeight: 700, lineHeight: 1.5, fontSize: rem(18), ...responsive({ sm: 19 }) },
  h6: { fontWeight: 600, lineHeight: 28 / 18, fontSize: rem(17), ...responsive({ sm: 18 }) },
  subtitle1: { fontWeight: 600, lineHeight: 1.5, fontSize: rem(16) },
  subtitle2: { fontWeight: 600, lineHeight: 22 / 14, fontSize: rem(14) },
  body1: { lineHeight: 1.5, fontSize: rem(16) },
  body2: { lineHeight: 22 / 14, fontSize: rem(14) },
  caption: { lineHeight: 1.5, fontSize: rem(12) },
  overline: { fontWeight: 700, lineHeight: 1.5, fontSize: rem(12), textTransform: 'uppercase' },
  button: { fontWeight: 700, lineHeight: 24 / 14, fontSize: rem(14), textTransform: 'unset' },
};

// ----------------------------------------------------------------------

export function createShadows(mode: 'light' | 'dark'): Shadows {
  const c = mode === 'dark' ? '#000000' : grey[500];
  const [a, b, d] = [alpha(c, 0.2), alpha(c, 0.14), alpha(c, 0.12)];
  const mk = (x: string) => x.replace(/@1/g, a).replace(/@2/g, b).replace(/@3/g, d);
  return [
    'none',
    ...[
      '0px 2px 1px -1px @1,0px 1px 1px 0px @2,0px 1px 3px 0px @3',
      '0px 3px 1px -2px @1,0px 2px 2px 0px @2,0px 1px 5px 0px @3',
      '0px 3px 3px -2px @1,0px 3px 4px 0px @2,0px 1px 8px 0px @3',
      '0px 2px 4px -1px @1,0px 4px 5px 0px @2,0px 1px 10px 0px @3',
      '0px 3px 5px -1px @1,0px 5px 8px 0px @2,0px 1px 14px 0px @3',
      '0px 3px 5px -1px @1,0px 6px 10px 0px @2,0px 1px 18px 0px @3',
      '0px 4px 5px -2px @1,0px 7px 10px 1px @2,0px 2px 16px 1px @3',
      '0px 5px 5px -3px @1,0px 8px 10px 1px @2,0px 3px 14px 2px @3',
      '0px 5px 6px -3px @1,0px 9px 12px 1px @2,0px 3px 16px 2px @3',
      '0px 6px 6px -3px @1,0px 10px 14px 1px @2,0px 4px 18px 3px @3',
      '0px 6px 7px -4px @1,0px 11px 15px 1px @2,0px 4px 20px 3px @3',
      '0px 7px 8px -4px @1,0px 12px 17px 2px @2,0px 5px 22px 4px @3',
      '0px 7px 8px -4px @1,0px 13px 19px 2px @2,0px 5px 24px 4px @3',
      '0px 7px 9px -4px @1,0px 14px 21px 2px @2,0px 5px 26px 4px @3',
      '0px 8px 9px -5px @1,0px 15px 22px 2px @2,0px 6px 28px 5px @3',
      '0px 8px 10px -5px @1,0px 16px 24px 2px @2,0px 6px 30px 5px @3',
      '0px 8px 11px -5px @1,0px 17px 26px 2px @2,0px 6px 32px 5px @3',
      '0px 9px 11px -5px @1,0px 18px 28px 2px @2,0px 7px 34px 6px @3',
      '0px 9px 12px -6px @1,0px 19px 29px 2px @2,0px 7px 36px 6px @3',
      '0px 10px 13px -6px @1,0px 20px 31px 3px @2,0px 8px 38px 7px @3',
      '0px 10px 13px -6px @1,0px 21px 33px 3px @2,0px 8px 40px 7px @3',
      '0px 10px 14px -6px @1,0px 22px 35px 3px @2,0px 8px 42px 7px @3',
      '0px 11px 14px -7px @1,0px 23px 36px 3px @2,0px 9px 44px 8px @3',
      '0px 11px 15px -7px @1,0px 24px 38px 3px @2,0px 9px 46px 8px @3',
    ].map(mk),
  ] as Shadows;
}

// ----------------------------------------------------------------------

/** Minimals `theme.customShadows`, computed from the active palette (no CSS variables). */
export function customShadows(theme: Theme) {
  const dark = theme.palette.mode === 'dark';
  const c = dark ? '#000000' : grey[500];
  const p = (col: string) => `0 8px 16px 0 ${alpha(col, 0.24)}`;
  return {
    z1: `0 1px 2px 0 ${alpha(c, 0.16)}`,
    z4: `0 4px 8px 0 ${alpha(c, 0.16)}`,
    z8: `0 8px 16px 0 ${alpha(c, 0.16)}`,
    z12: `0 12px 24px -4px ${alpha(c, 0.16)}`,
    z16: `0 16px 32px -4px ${alpha(c, 0.16)}`,
    z20: `0 20px 40px -4px ${alpha(c, 0.16)}`,
    z24: `0 24px 48px 0 ${alpha(c, 0.16)}`,
    dialog: `-40px 40px 80px -8px ${alpha('#000000', 0.24)}`,
    card: `0 0 2px 0 ${alpha(c, 0.2)}, 0 12px 24px -4px ${alpha(c, 0.12)}`,
    dropdown: `0 0 2px 0 ${alpha(c, 0.24)}, -20px 20px 40px -4px ${alpha(c, 0.24)}`,
    primary: p(base.primary.main),
    secondary: p(base.secondary.main),
    info: p(base.info.main),
    success: p(base.success.main),
    warning: p(base.warning.main),
    error: p(base.error.main),
  };
}
