import type { MixinsExtend } from './mixins/mixins';
import type { ChipExtendVariant } from './components/chip';
import type { BadgeExtendVariant } from './components/badge';
import type { SliderExtendColor } from './components/slider';
import type { ButtonExtendVariant } from './components/button';
import type { FabExtendVariant } from './components/button-fab';
import type { AvatarGroupExtendVariant } from './components/avatar';
import type { ButtonGroupExtendVariant } from './components/button-group';
import type { PaginationExtendColor, PaginationExtendVariant } from './components/pagination';

// Type-only augmentation for the ported console theme (not emitted in the package d.ts).
declare module '@mui/material/styles' {
  interface Shape {
    borderRadius: number;
  }
  interface TypeBackground {
    neutral: string;
  }
  interface PaletteColor {
    lighter: string;
    darker: string;
  }
  interface SimplePaletteColorOptions {
    lighter?: string;
    darker?: string;
  }
  interface TypographyVariants {
    fontWeightSemiBold: React.CSSProperties['fontWeight'];
    fontSecondaryFamily: React.CSSProperties['fontFamily'];
  }
  interface TypographyVariantsOptions {
    fontWeightSemiBold?: React.CSSProperties['fontWeight'];
    fontSecondaryFamily?: React.CSSProperties['fontFamily'];
  }
  interface Mixins extends MixinsExtend {}
  interface MixinsOptions extends Partial<MixinsExtend> {}
}
declare module '@mui/material/AvatarGroup' {
  interface AvatarGroupPropsVariantOverrides extends AvatarGroupExtendVariant {}
}
declare module '@mui/material/Badge' {
  interface BadgePropsVariantOverrides extends BadgeExtendVariant {}
}
declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides extends ButtonExtendVariant {}
}
declare module '@mui/material/ButtonGroup' {
  interface ButtonGroupPropsVariantOverrides extends ButtonGroupExtendVariant {}
}
declare module '@mui/material/Fab' {
  interface FabPropsVariantOverrides extends FabExtendVariant {}
}
declare module '@mui/material/Chip' {
  interface ChipPropsVariantOverrides extends ChipExtendVariant {}
}
declare module '@mui/material/Pagination' {
  interface PaginationPropsVariantOverrides extends PaginationExtendVariant {}
  interface PaginationPropsColorOverrides extends PaginationExtendColor {}
}
declare module '@mui/material/Slider' {
  interface SliderPropsColorOverrides extends SliderExtendColor {}
}
export {};
