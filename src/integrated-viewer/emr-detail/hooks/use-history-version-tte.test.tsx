import type { ReactNode } from 'react';

import { waitFor, renderHook } from '@testing-library/react';
import { it, vi, expect, describe, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useHistoryVersionTte } from './use-history-version-tte';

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

describe('useHistoryVersionTte', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks version signed when provenance search returns signature data', async () => {
    searchProvenanceByVersionTarget.mockImplementation(
      async (_t: string, _id: string, versionId: string) => {
        if (versionId === 'v-signed') {
          return {
            resourceType: 'Bundle',
            entry: [
              {
                resource: {
                  resourceType: 'Provenance',
                  signature: [{ data: 'signed-jws' }],
                },
              },
            ],
          };
        }
        return { resourceType: 'Bundle', entry: [] };
      }
    );

    const { result } = renderHook(
      () =>
        useHistoryVersionTte('Composition', 'comp-1', {
          versionIds: ['v-signed', 'v-plain'],
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.signedByVersionId.get('v-signed')).toBe(true);
      expect(result.current.signedByVersionId.get('v-plain')).toBe(false);
    });

    expect(searchProvenanceByVersionTarget).toHaveBeenCalledWith(
      'Composition',
      'comp-1',
      'v-signed',
      expect.anything()
    );
    expect(searchProvenanceByVersionTarget).toHaveBeenCalledWith(
      'Composition',
      'comp-1',
      'v-plain',
      expect.anything()
    );
  });

  it('treats unsigned provenance and fetch errors as not signed', async () => {
    searchProvenanceByVersionTarget.mockImplementation(
      async (_t: string, _id: string, versionId: string) => {
        if (versionId === 'v-error') {
          throw new Error('network');
        }
        return {
          resourceType: 'Bundle',
          entry: [
            {
              resource: {
                resourceType: 'Provenance',
                signature: [],
              },
            },
          ],
        };
      }
    );

    const { result } = renderHook(
      () =>
        useHistoryVersionTte('Composition', 'comp-1', {
          versionIds: ['v-unsigned', 'v-error'],
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.signedByVersionId.get('v-unsigned')).toBe(false);
      expect(result.current.signedByVersionId.get('v-error')).toBe(false);
    });
  });
});
