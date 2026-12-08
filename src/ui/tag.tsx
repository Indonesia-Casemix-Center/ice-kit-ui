import type { Theme, SxProps } from '@mui/material/styles';

import { alpha, styled } from '@mui/material/styles';

// ----------------------------------------------------------------------

export type TagColor =
  'default' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';
export type TagVariant = 'filled' | 'outlined' | 'soft' | 'inverted';

export interface TagProps extends Omit<React.ComponentProps<'span'>, 'color'> {
  sx?: SxProps<Theme>;
  disabled?: boolean;
  color?: TagColor;
  variant?: TagVariant;
  endIcon?: React.ReactNode;
  startIcon?: React.ReactNode;
}

const TagRoot = styled('span', {
  shouldForwardProp: (prop: string) => !['color', 'variant', 'disabled', 'sx'].includes(prop),
})<{ color: TagColor; variant: TagVariant; disabled?: boolean }>(({
  color,
  variant,
  disabled,
  theme,
}) => {
  const { palette } = theme;
  const isDark = palette.mode === 'dark';
  const tone = color === 'default' ? null : palette[color];
  const fg = palette.text.primary;

  let colors: Record<string, string>;
  if (!tone) {
    colors = {
      filled: { color: isDark ? palette.grey[800] : palette.common.white, backgroundColor: fg },
      outlined: { color: fg, backgroundColor: 'transparent', border: `1px solid ${fg}` },
      soft: { color: palette.text.secondary, backgroundColor: alpha(palette.grey[500], 0.16) },
      inverted: { color: palette.grey[800], backgroundColor: palette.grey[300] },
    }[variant] as Record<string, string>;
  } else {
    colors = {
      filled: { color: tone.contrastText, backgroundColor: tone.main },
      outlined: {
        color: tone.main,
        backgroundColor: 'transparent',
        border: `1px solid ${tone.main}`,
      },
      soft: {
        color: isDark ? tone.light : tone.dark,
        backgroundColor: alpha(tone.main, 0.16),
      },
      inverted: { color: tone.dark, backgroundColor: tone.light },
    }[variant] as Record<string, string>;
  }

  return {
    height: 24,
    minWidth: 24,
    lineHeight: 0,
    flexShrink: 0,
    cursor: 'default',
    alignItems: 'center',
    whiteSpace: 'nowrap',
    display: 'inline-flex',
    gap: theme.spacing(0.75),
    justifyContent: 'center',
    padding: theme.spacing(0, 0.75),
    fontSize: theme.typography.pxToRem(12),
    fontWeight: theme.typography.fontWeightBold,
    borderRadius: Number(theme.shape.borderRadius) * 0.75,
    ...colors,
    ...(disabled && { opacity: 0.48, pointerEvents: 'none' as const }),
  };
});

const TagIcon = styled('span')({
  width: 16,
  height: 16,
  flexShrink: 0,
  '& svg, img': { width: '100%', height: '100%', objectFit: 'cover' },
});

/** Theme-agnostic replacement for the app's `Label` (soft / filled / outlined / inverted). */
export function Tag({
  sx,
  endIcon,
  children,
  startIcon,
  disabled,
  variant = 'soft',
  color = 'default',
  ...other
}: TagProps) {
  return (
    <TagRoot color={color} variant={variant} disabled={disabled} sx={sx} {...other}>
      {startIcon && <TagIcon>{startIcon}</TagIcon>}
      {typeof children === 'string'
        ? children.charAt(0).toUpperCase() + children.slice(1)
        : children}
      {endIcon && <TagIcon>{endIcon}</TagIcon>}
    </TagRoot>
  );
}
