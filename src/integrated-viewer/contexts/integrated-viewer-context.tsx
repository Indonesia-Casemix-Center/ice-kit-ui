import type { ReactNode } from 'react';

import { useContext, createContext } from 'react';

import { useDicomViewer } from '../hooks/use-dicom-viewer';
import { useImagingStudyCache } from '../hooks/use-imaging-study-cache';
import { useEvidenceDrawer } from '../emr-detail/hooks/use-evidence-drawer';
import { useSignatureVerification } from '../hooks/use-signature-verification';
import { useResourceHistoryPanel } from '../emr-detail/hooks/use-resource-history-panel';

type EncounterEverythingContextValue = {
  // DICOM viewer
  dicomViewer: ReturnType<typeof useDicomViewer>;
  // Imaging study cache
  imagingStudyCache: ReturnType<typeof useImagingStudyCache>;
  // Signature verification
  signatureVerification: ReturnType<typeof useSignatureVerification>;
  // Evidence drawer
  evidenceDrawer: ReturnType<typeof useEvidenceDrawer>;
  // Resource history panel
  resourceHistoryPanel: ReturnType<typeof useResourceHistoryPanel>;
};

const EncounterEverythingContext = createContext<EncounterEverythingContextValue | null>(null);

type EncounterEverythingProviderProps = {
  children: ReactNode;
  dicomViewerOptions?: Parameters<typeof useDicomViewer>[0];
  imagingStudyCacheOptions?: Parameters<typeof useImagingStudyCache>[0];
};

export function EncounterEverythingProvider({
  children,
  dicomViewerOptions,
  imagingStudyCacheOptions,
}: EncounterEverythingProviderProps) {
  const dicomViewer = useDicomViewer(dicomViewerOptions);
  const imagingStudyCache = useImagingStudyCache(imagingStudyCacheOptions);
  const signatureVerification = useSignatureVerification();
  const evidenceDrawer = useEvidenceDrawer();
  const resourceHistoryPanel = useResourceHistoryPanel();

  const value: EncounterEverythingContextValue = {
    dicomViewer,
    imagingStudyCache,
    signatureVerification,
    evidenceDrawer,
    resourceHistoryPanel,
  };

  return (
    <EncounterEverythingContext.Provider value={value}>
      {children}
    </EncounterEverythingContext.Provider>
  );
}

export function useEncounterEverythingContext() {
  const context = useContext(EncounterEverythingContext);
  if (!context) {
    throw new Error(
      'useEncounterEverythingContext must be used within EncounterEverythingProvider'
    );
  }
  return context;
}

/** Optional access for components that may render outside the provider (e.g. menu fallbacks). */
export function useOptionalEncounterEverythingContext() {
  return useContext(EncounterEverythingContext);
}
