import type { ReactNode } from 'react';

import { useContext, createContext } from 'react';

// ----------------------------------------------------------------------

const FhirSimulationModeContext = createContext(false);

type FhirSimulationModeProviderProps = {
  children: ReactNode;
};

export function FhirSimulationModeProvider({ children }: FhirSimulationModeProviderProps) {
  return <FhirSimulationModeContext.Provider value>{children}</FhirSimulationModeContext.Provider>;
}

/** Safe when provider missing — production EmrDetail unchanged. */
export function useOptionalFhirSimulationMode(): boolean {
  return useContext(FhirSimulationModeContext);
}
