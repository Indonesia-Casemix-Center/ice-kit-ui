import { ResourceActionsMenu } from './resource-actions-menu';

import type { ResourceHistoryContext } from '../../hooks/use-resource-history-panel';

type ViewJsonButtonProps = {
  /** @deprecated Ignored — menu is self-explanatory. */
  title?: string;
  payload?: {
    resourceType?: string;
    id?: string;
    [key: string]: unknown;
  };
  onOpen?: (payload: unknown) => void;
  historyContext?: ResourceHistoryContext;
};

/**
 * @deprecated Use `ResourceActionsMenu` instead.
 * Thin compatibility wrapper that renders the actions menu.
 */
export function ViewJsonButton({ payload, onOpen, historyContext }: ViewJsonButtonProps) {
  return <ResourceActionsMenu payload={payload} onOpen={onOpen} historyContext={historyContext} />;
}
