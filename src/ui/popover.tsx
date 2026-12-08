import type { PaperProps } from '@mui/material/Paper';
import type { PopoverProps } from '@mui/material/Popover';

import { useState, useCallback } from 'react';

import MuiPopover from '@mui/material/Popover';

// ----------------------------------------------------------------------

export type UsePopoverReturn = {
  open: boolean;
  anchorEl: HTMLElement | null;
  onOpen: (event: React.MouseEvent<HTMLElement>) => void;
  onClose: () => void;
  setAnchorEl: (el: HTMLElement | null) => void;
};

/** Open/close state for a Popover anchored to the clicked element. */
export function usePopover(): UsePopoverReturn {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const onOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  }, []);
  const onClose = useCallback(() => setAnchorEl(null), []);
  return { open: Boolean(anchorEl), anchorEl, onOpen, onClose, setAnchorEl };
}

export type IcePopoverProps = PopoverProps & {
  /** Accepted for API compatibility with the FE popover; the arrow is not rendered. */
  slotProps?: PopoverProps['slotProps'] & { arrow?: unknown; paper?: PaperProps };
};

export function Popover({ children, slotProps, ...other }: IcePopoverProps) {
  const { paper, ...rest } = (slotProps ?? {}) as Record<string, any>;
  delete rest.arrow;
  return (
    <MuiPopover
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      slotProps={{
        ...rest,
        paper: {
          ...(paper ?? {}),
          sx: [
            { width: 'auto', overflow: 'inherit' },
            ...(Array.isArray(paper?.sx) ? paper.sx : [paper?.sx]),
          ],
        },
      }}
      {...other}
    >
      {children}
    </MuiPopover>
  );
}
