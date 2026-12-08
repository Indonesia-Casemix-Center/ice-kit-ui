import type { TteCartItem } from '~/provider/types';

import Box from '@mui/material/Box';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';

import { Tag } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { scrollToTteResource } from '~/integrated-viewer/utils/tte-resource-anchor';

import { useTte } from './use-tte';

// ----------------------------------------------------------------------

export type TteCartPanelProps = {
  /** Override the adapter's items. */
  items?: TteCartItem[];
  /** Called after the viewer scrolled to (or failed to find) the resource. */
  onItemClick?: (item: TteCartItem) => void;
};

function statusOf(item: TteCartItem): { label: string; color: 'success' | 'warning' | 'default' } {
  if (item.signed) return { label: 'Sudah TTE', color: 'success' };
  if (item.ensuringProvenance) return { label: 'Menyiapkan', color: 'warning' };
  return { label: 'Belum TTE', color: 'default' };
}

/**
 * Read-only list of the host's TTE cart. Clicking an item jumps to the related resource
 * (`adapter.onJumpToResource`, falling back to scrolling to the resource anchor).
 * Renders nothing when TTE is disabled or the cart is empty.
 */
export function TteCartPanel({ items: itemsProp, onItemClick }: TteCartPanelProps) {
  const { enabled, adapter, items: adapterItems } = useTte();
  const t = useLabels();
  const items = itemsProp ?? adapterItems;

  if (!enabled || items.length === 0) {
    return null;
  }

  const handleClick = (item: TteCartItem) => {
    if (adapter?.onJumpToResource) {
      adapter.onJumpToResource(item);
    } else {
      scrollToTteResource(item.targetReference);
    }
    onItemClick?.(item);
  };

  return (
    <Box id="tte-cart-panel">
      <Typography variant="subtitle2" sx={{ px: 2, pt: 1 }}>
        {t('tte.cart.title', 'Daftar TTE')}
      </Typography>
      <List dense disablePadding>
        {items.map((item) => {
          const status = statusOf(item);
          return (
            <ListItemButton key={item.targetReference} onClick={() => handleClick(item)}>
              <ListItemText
                primary={item.title ?? item.targetReference}
                secondary={item.title ? item.targetReference : undefined}
              />
              <Tag color={status.color}>{status.label}</Tag>
              {adapter?.renderItemActions?.(item)}
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}
