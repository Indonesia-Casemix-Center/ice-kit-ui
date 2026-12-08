import React, { useRef, useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Drawer from '@mui/material/Drawer';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Icon } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { sanitizeCreatorIdentifiers } from '../../utils/sanitize-json';

type DrawerSide = 'left' | 'right';

type Props = {
  open: boolean;
  onClose: () => void;
  payload: any;
  /**
   * Left offset (CSS length) on large screens, e.g. the width of a host app's sidebar so the
   * drawer does not cover it. Default 0.
   */
  offsetLeft?: string | number;
};

const EvidenceDrawer: React.FC<Props> = ({ open, onClose, payload, offsetLeft = 0 }) => {
  const t = useLabels();
  const paperRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [anchor, setAnchor] = useState<DrawerSide>('right');

  // Backdrop uses pointer-events: none so the page can scroll; close on outside click manually.
  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || paperRef.current?.contains(target)) return;
      onClose();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open, onClose]);

  // Keep wheel scrolling inside the drawer from chaining to the main page.
  useEffect(() => {
    if (!open) return undefined;

    const drawerEl = paperRef.current;
    if (!drawerEl) return undefined;

    const handleWheel = (event: WheelEvent) => {
      const scrollEl = scrollRef.current;
      const target = event.target as Node | null;

      if (scrollEl && target && scrollEl.contains(target)) {
        const { scrollTop, scrollHeight, clientHeight } = scrollEl;
        const canScrollUp = scrollTop > 0;
        const canScrollDown = scrollTop + clientHeight < scrollHeight - 1;

        if ((event.deltaY < 0 && canScrollUp) || (event.deltaY > 0 && canScrollDown)) {
          return;
        }
      }

      event.preventDefault();
    };

    drawerEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => drawerEl.removeEventListener('wheel', handleWheel);
  }, [open, anchor]);

  const sanitizedPayload = useMemo(() => sanitizeCreatorIdentifiers(payload), [payload]);

  const formattedJson = useMemo(
    () => (sanitizedPayload != null ? JSON.stringify(sanitizedPayload, null, 2) : ''),
    [sanitizedPayload]
  );

  const handleCopy = async () => {
    if (!sanitizedPayload) return;

    try {
      const jsonString = formattedJson || JSON.stringify(sanitizedPayload, null, 2);
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      // Fallback for environments without async clipboard support
      const textArea = document.createElement('textarea');
      textArea.value = formattedJson || JSON.stringify(sanitizedPayload, null, 2);
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(textArea.value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1000);
        } else {
          console.warn('Clipboard API not available; copy fallback skipped.');
        }
      } catch (err) {
        console.error('Fallback copy failed:', err);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleToggleSide = () => {
    setAnchor((prev) => (prev === 'right' ? 'left' : 'right'));
  };

  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={onClose}
      disableScrollLock
      slotProps={{
        backdrop: {
          sx: { pointerEvents: 'none' },
        },
        paper: {
          ref: paperRef,
          sx: {
            width: { xs: '100%', sm: '90%', md: '75%', lg: '50%' },
            pointerEvents: 'auto',
            ...(anchor === 'right'
              ? { ml: 'auto' }
              : {
                  // Keep clear of the dashboard nav (desktop vertical/mini only)
                  left: { xs: 0, lg: offsetLeft },
                  mr: 'auto',
                }),
          },
        },
      }}
    >
      <Box
        sx={{
          width: '100%',
          p: 2,
          bgcolor: 'background.paper',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
          }}
        >
          <Typography variant="h6">{t('emr.dialogs.rawJsonData', 'Raw JSON Data')}</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip
              title={
                copied
                  ? t('common.copied', 'Copied!')
                  : t('emr.dialogs.copyToClipboard', 'Copy to clipboard')
              }
            >
              <IconButton onClick={handleCopy} size="small">
                <Icon
                  icon={(copied ? 'eva:checkmark-fill' : 'eva:copy-fill') as any}
                  width={20}
                  height={20}
                />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('emr.dialogs.swapSide', 'Swap side')}>
              <IconButton
                onClick={handleToggleSide}
                size="small"
                aria-label={t('emr.dialogs.swapSide', 'Swap side')}
              >
                <Icon
                  icon={'solar:transfer-horizontal-bold-duotone' as any}
                  width={20}
                  height={20}
                />
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose} size="small" aria-label={t('common.close', 'Tutup')}>
              <Icon icon="eva:close-fill" width={20} height={20} />
            </IconButton>
          </Box>
        </Box>
        <Paper
          ref={scrollRef}
          sx={{
            p: 2,
            flex: 1,
            overflow: 'auto',
            bgcolor: 'background.default',
            overscrollBehavior: 'contain',
          }}
        >
          <Box
            component="pre"
            sx={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontSize: '0.8rem',
              minHeight: '100%',
            }}
          >
            {formattedJson || t('common.noData', 'No data')}
          </Box>
        </Paper>
      </Box>
    </Drawer>
  );
};

export default EvidenceDrawer;
