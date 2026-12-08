import type { ReactNode } from 'react';

import { waitFor, renderHook } from '@testing-library/react';
import { it, vi, expect, describe, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useVersionScopedProvenance } from './use-version-scoped-provenance';

const { searchProvenanceByVersionTarget } = vi.hoisted(() => ({
  searchProvenanceByVersionTarget: vi.fn(),
}));

vi.mock('~/provider/ice-kit-provider', () => ({
  useIceClient: () => ({ searchProvenanceByVersionTarget }),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useVersionScopedProvenance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns signed status and provenance for a version with signature data', async () => {
    searchProvenanceByVersionTarget.mockResolvedValue({
      resourceType: 'Bundle',
      entry: [
        {
          resource: {
            resourceType: 'Provenance',
            id: 'prov-1',
            signature: [{ data: 'signed-jws' }],
          },
        },
      ],
    });

    const { result } = renderHook(
      () =>
        useVersionScopedProvenance({
          resourceType: 'Composition',
          id: 'comp-1',
          meta: { versionId: 'v-signed' },
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.tteStatus).toBe('signed'));
    expect(result.current.hasSignatureData).toBe(true);
    expect(result.current.provenanceResources[0]?.id).toBe('prov-1');
    expect(result.current.ensureSupported).toBe(false);
  });

  it('returns unsigned without create when version has no signed provenance', async () => {
    searchProvenanceByVersionTarget.mockResolvedValue({
      resourceType: 'Bundle',
      entry: [],
    });

    const { result } = renderHook(
      () =>
        useVersionScopedProvenance({
          resourceType: 'Composition',
          id: 'comp-1',
          meta: { versionId: 'v-plain' },
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.tteStatus).toBe('unsigned'));
    expect(result.current.hasSignatureData).toBe(false);
    expect(result.current.ensureSupported).toBe(false);
  });

  it('does not fetch when disabled', async () => {
    renderHook(
      () =>
        useVersionScopedProvenance(
          {
            resourceType: 'Composition',
            id: 'comp-1',
            meta: { versionId: 'v-1' },
          },
          { enabled: false }
        ),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(searchProvenanceByVersionTarget).not.toHaveBeenCalled();
    });
  });
});
