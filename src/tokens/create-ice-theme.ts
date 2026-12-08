import './theme/extend-theme-types';

import type { ThemeOptions } from '@mui/material/styles';

import { createTheme } from '@mui/material/styles';

import { mixins } from './theme/mixins/mixins';
import { components } from './theme/components';
import { typography, createPalette, createShadows } from './theme/core';

// ----------------------------------------------------------------------

/**
 * MUI theme that reproduces the claims console look (palette, Public Sans/Barlow typography,
 * shadows, component overrides). Load the fonts in the host app (`@fontsource-variable/public-sans`,
 * `@fontsource/barlow`); without them the system font is used.
 */
export function createIceTheme(mode: 'light' | 'dark' = 'light', overrides: ThemeOptions = {}) {
  return createTheme(
    {
      palette: createPalette(mode),
      shadows: createShadows(mode),
      shape: { borderRadius: 8 },
      typography,
      mixins,
      components,
    } as ThemeOptions,
    overrides
  );
}
