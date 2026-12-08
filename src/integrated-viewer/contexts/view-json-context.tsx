import type { ReactNode } from 'react';
import type { OpenHistoryParams } from '~/integrated-viewer/emr-detail/hooks/use-resource-history-panel';

import { useContext, createContext } from 'react';

// ----------------------------------------------------------------------

export type ViewJsonContextValue = {
  onOpenRaw: (p: unknown) => void;
  onOpenHistory?: (params: OpenHistoryParams) => void;
};

const ViewJsonContext = createContext<ViewJsonContextValue | undefined>(undefined);

// ----------------------------------------------------------------------

type ViewJsonProviderProps = {
  value: ViewJsonContextValue;
  children: ReactNode;
};

export function ViewJsonProvider({ value, children }: ViewJsonProviderProps) {
  return <ViewJsonContext.Provider value={value}>{children}</ViewJsonContext.Provider>;
}

export function useViewJsonContext(): ViewJsonContextValue | undefined {
  return useContext(ViewJsonContext);
}
