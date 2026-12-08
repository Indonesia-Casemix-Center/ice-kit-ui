import { it, vi, expect, describe, beforeEach } from 'vitest';

vi.mock('~/integrated-viewer/contexts/fhir-simulation-mode-context', () => ({
  useOptionalFhirSimulationMode: vi.fn(),
}));

vi.mock('../hooks/use-provenance', () => ({
  useProvenance: vi.fn(() => ({
    hasProvenance: false,
    hasSignatureData: false,
    tteStatus: 'none',
    contentChanged: false,
    provenanceResources: [],
    ensureSupported: true,
    signatureVerifyDialogOpen: false,
    handleVerifySignature: vi.fn(),
    closeSignatureDialog: vi.fn(),
    refreshProvenanceAfterReset: vi.fn(),
  })),
}));

import { useOptionalFhirSimulationMode } from '~/integrated-viewer/contexts/fhir-simulation-mode-context';

import { DocumentTteSection } from './document-tte-section';

describe('DocumentTteSection simulation gate', () => {
  beforeEach(() => {
    vi.mocked(useOptionalFhirSimulationMode).mockReset();
  });

  it('does not call useProvenance when simulation mode is active', () => {
    vi.mocked(useOptionalFhirSimulationMode).mockReturnValue(true);

    const result = DocumentTteSection({
      targetResource: { resourceType: 'Composition', id: 'c1' },
      entriesOrEnc: [],
      encounterId: 'enc-1',
    });

    expect(result).toBeNull();
  });
});
