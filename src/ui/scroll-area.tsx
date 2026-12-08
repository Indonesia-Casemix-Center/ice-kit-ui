import type { Theme, SxProps } from '@mui/material/styles';

import Box from '@mui/material/Box';

// ----------------------------------------------------------------------

export type ScrollAreaProps = React.ComponentProps<typeof Box> & {
  fillContent?: boolean;
  sx?: SxProps<Theme>;
};

/** Plain scrollable container (replaces the simplebar-based Scrollbar). */
export function ScrollArea({ children, sx, ...other }: ScrollAreaProps) {
  return (
    <Box
      sx={[
        {
          overflow: 'auto',
          maxHeight: '100%',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--ice-muted-foreground, rgba(145,158,171,0.48)) transparent',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {children}
    </Box>
  );
}
