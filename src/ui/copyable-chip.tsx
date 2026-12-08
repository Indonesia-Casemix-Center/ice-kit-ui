import type { ChipProps } from '@mui/material/Chip';

import { useState } from 'react';

import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';

import { defaultLabels } from '~/provider/labels';
import { useOptionalIceKit } from '~/provider/ice-kit-provider';

import { softSx } from './theme-utils';

// ----------------------------------------------------------------------

export type CopyableChipProps = Omit<ChipProps, 'onClick' | 'label' | 'variant'> & {
  /** `soft` (default, as in the console) is drawn with `softSx`, so it works under any MUI theme. */
  variant?: ChipProps['variant'] | 'soft';
  value: string;
  type?: 'id' | 'default';
  onCopy?: (value: string) => void;
  /** FHIR code system URI shown in the tooltip when wrapping a terminology code. */
  system?: string;
  tooltipText?: string;
  copiedTooltipText?: string;
  tooltipPlacement?: 'top' | 'bottom' | 'left' | 'right';
};

/**
 * Formats the display value based on type.
 * For 'id' type with length > 10, returns first 2 chars + "..." + last 4 chars.
 * Otherwise returns the original value.
 */
function formatDisplayValue(value: string, type?: 'id' | 'default'): string {
  if (type === 'id' && value.length > 10) {
    return `${value.slice(0, 2)}...${value.slice(-4)}`;
  }
  return value;
}

export function CopyableChip({
  value,
  type = 'default',
  onCopy,
  system,
  tooltipText,
  tooltipPlacement = 'bottom',
  copiedTooltipText,
  variant = 'soft',
  color = 'default',
  size = 'small',
  sx,
  ...other
}: CopyableChipProps) {
  const [copied, setCopied] = useState(false);
  const labels = useOptionalIceKit()?.labels ?? defaultLabels;

  const displayValue = formatDisplayValue(value, type);
  const isTruncated = type === 'id' && value.length > 10;

  // Priority: copied state → explicit tooltipText → code system → truncated full value → default
  const getTooltipTitle = () => {
    if (copied) {
      return copiedTooltipText ?? labels['common.copied'];
    }
    if (tooltipText) {
      return tooltipText;
    }
    if (system) {
      return system;
    }
    if (isTruncated) {
      return value;
    }
    return labels['common.clickToCopy'];
  };

  const tooltipTitle = getTooltipTitle();

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent parent click events

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopy?.(value);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = value;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        onCopy?.(value);
      } catch (err) {
        console.error('Fallback copy failed:', err);
      }
      document.body.removeChild(textArea);
    }
  };

  return (
    <Tooltip title={tooltipTitle} placement={tooltipPlacement}>
      <span>
        <Chip
          label={displayValue}
          onClick={handleCopy}
          variant={variant === 'soft' ? 'filled' : variant}
          color={color}
          size={size}
          sx={[
            variant === 'soft' ? softSx(color) : {},
            {
              cursor: 'pointer',
              userSelect: 'none',
              opacity: 0.75,
              '&:hover': {
                opacity: 0.9,
              },
              width: 'fit-content',
              maxWidth: 'unset',
              minWidth: 0,
            },
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
          {...other}
        />
      </span>
    </Tooltip>
  );
}
