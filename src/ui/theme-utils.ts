import type { Theme } from '@mui/material/styles';

import { alpha } from '@mui/material/styles';

import { customShadows } from '~/tokens/theme/core';

export type SoftColor =
  'default' | 'inherit' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';
export function softSx(color: SoftColor = 'default') {
  return (theme: Theme) => {
    const neutral = color === 'default' || color === 'inherit';
    const base = neutral ? theme.palette.grey[500] : theme.palette[color].main;
    const text = neutral
      ? theme.palette.text.secondary
      : theme.palette[color][theme.palette.mode === 'dark' ? 'light' : 'dark'];
    return {
      color: text,
      backgroundColor: alpha(base, 0.16),
      '&:hover': { backgroundColor: alpha(base, 0.32) },
    };
  };
}

/** Minimals `background.neutral`; the ice theme defines it, other themes get a grey wash. */
export const neutralBg = (theme: Theme): string =>
  (theme.palette.background as { neutral?: string }).neutral ??
  alpha(theme.palette.grey[500], 0.08);

/** Minimals `palette.X.lighter` / `.darker`; falls back to a soft tint / `dark` on other themes. */
export const tone = (
  theme: Theme,
  color: 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error',
  key: 'lighter' | 'darker'
): string => {
  const p = theme.palette[color] as unknown as Record<string, string>;
  return p[key] ?? (key === 'lighter' ? alpha(p.main, 0.16) : p.dark);
};

/** Minimals `theme.customShadows` z1 (sm) / z8 (md) / z16 (lg); overridable with `--ice-shadow-*`. */
export const iceShadow = (theme: Theme, size: 'sm' | 'md' | 'lg'): string => {
  const s = customShadows(theme);
  const v = { sm: s.z1, md: s.z8, lg: s.z16 }[size];
  return size === 'lg' ? v : `var(--ice-shadow-${size}, ${v})`;
};
