import type { TteAdapter, TteCartItem } from '~/provider/types';

import { useOptionalIceKit } from '~/provider/ice-kit-provider';

// ----------------------------------------------------------------------

const EMPTY_ITEMS: TteCartItem[] = [];
const EMPTY_REVISIONS: Record<string, number> = {};
const noop = () => {};

export type UseTteReturn = {
  enabled: boolean;
  adapter: TteAdapter | undefined;
  items: TteCartItem[];
  isItemSelected: (targetReference: string) => boolean;
  highlightItem: (targetReference: string) => void;
  openCart: () => void;
  provenanceResetRevisions: Record<string, number>;
  canToggle: boolean;
};

/** Never throws: without an adapter every field is a safe no-op / empty value. */
export function useTte(): UseTteReturn {
  const adapter = useOptionalIceKit()?.tte;

  return {
    adapter,
    enabled: adapter?.enabled ?? false,
    items: adapter?.items ?? EMPTY_ITEMS,
    isItemSelected: adapter?.isItemSelected ?? (() => false),
    highlightItem: adapter?.highlightItem ?? noop,
    openCart: adapter?.openCart ?? noop,
    provenanceResetRevisions: adapter?.provenanceResetRevisions ?? EMPTY_REVISIONS,
    canToggle: Boolean(adapter?.onToggleResource),
  };
}
