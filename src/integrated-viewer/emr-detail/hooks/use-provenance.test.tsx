import type { ReactNode } from 'react';
import type { TteCartItem } from '~/provider/types';
import type { Paging, CommonResponse } from '~/shared/types/common';
import type { ResourceProvenanceResult } from '~/shared/types/provenance';

import { it, vi, expect, describe, beforeEach } from 'vitest';
import { act, waitFor, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useTte } from '~/tte/use-tte';

import { useProvenance } from './use-provenance';

type ProvenanceResponse = CommonResponse<ResourceProvenanceResult>;

const emptyPaging: Paging = {
  totalPages: 0,
  totalElement: 0,
  page: 1,
  size: 0,
  hasNext: false,
  hasPrevious: false,
};

const { getResourceProvenance, searchProvenanceByVersionTarget } = vi.hoisted(() => ({
  getResourceProvenance: vi.fn(),
  searchProvenanceByVersionTarget: vi.fn(),
}));

vi.mock('~/provider/ice-kit-provider', () => ({
  useIceClient: () => ({ getResourceProvenance, searchProvenanceByVersionTarget }),
}));

vi.mock('~/tte/use-tte', () => ({
  useTte: vi.fn(),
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

type CartMock = {
  items: TteCartItem[];
  provenanceResetRevisions: Record<string, number>;
};

function createCartItem(
  overrides: Partial<TteCartItem> & Pick<TteCartItem, 'targetReference'>
): TteCartItem {
  const [resourceType] = overrides.targetReference.split('/');
  return { resourceType: resourceType ?? 'Composition', signed: false, ...overrides };
}

function mockCart(state: CartMock) {
  vi.mocked(useTte).mockReturnValue({
    enabled: true,
    adapter: undefined,
    items: state.items,
    provenanceResetRevisions: state.provenanceResetRevisions,
    isItemSelected: () => false,
    highlightItem: vi.fn(),
    openCart: vi.fn(),
    canToggle: false,
  });
}

describe('useProvenance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCart({ items: [], provenanceResetRevisions: {} });
    searchProvenanceByVersionTarget.mockResolvedValue({
      resourceType: 'Bundle',
      entry: [],
    });
  });

  it('does not call the API for a signed bundle on first render', () => {
    const composition = {
      resourceType: 'Composition',
      id: 'comp-1',
      status: 'final',
      meta: { versionId: 'v1' },
    };
    const entries = [
      {
        resource: {
          resourceType: 'Provenance',
          id: 'prov-signed',
          target: [{ reference: 'Composition/comp-1' }],
          signature: [{ data: 'signed-jws' }],
        },
      },
    ];

    const { result } = renderHook(() => useProvenance(composition, entries), {
      wrapper: createWrapper(),
    });

    expect(result.current.tteStatus).toBe('signed');
    expect(result.current.loading).toBe(false);
    expect(getResourceProvenance).not.toHaveBeenCalled();
    expect(searchProvenanceByVersionTarget).not.toHaveBeenCalled();
  });

  it('falls back to version-target Provenance search when bundle is unsigned-only', async () => {
    const composition = {
      resourceType: 'Composition',
      id: 'comp-1',
      status: 'final',
      meta: { versionId: 'v-current' },
    };
    const entries = [
      {
        resource: {
          resourceType: 'Provenance',
          id: 'prov-unsigned',
          target: [{ reference: 'Composition/comp-1' }],
          signature: [{ data: '' }],
        },
      },
    ];

    searchProvenanceByVersionTarget.mockResolvedValue({
      resourceType: 'Bundle',
      entry: [
        {
          resource: {
            resourceType: 'Provenance',
            id: 'prov-signed-history',
            target: [{ reference: 'Composition/comp-1/_history/v-current' }],
            signature: [{ data: 'signed-jws' }],
          },
        },
      ],
    });

    const { result } = renderHook(() => useProvenance(composition, entries), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(searchProvenanceByVersionTarget).toHaveBeenCalledWith(
        'Composition',
        'comp-1',
        'v-current',
        expect.any(AbortSignal)
      );
      expect(result.current.tteStatus).toBe('signed');
      expect(result.current.hasSignatureData).toBe(true);
      expect(result.current.loading).toBe(false);
    });
    expect(getResourceProvenance).not.toHaveBeenCalled();
  });

  it('shows signed immediately on revision bump when cart item is signed and fetches once', async () => {
    const composition = {
      resourceType: 'Composition',
      id: 'comp-1',
      status: 'final',
      meta: { versionId: 'v1' },
    };
    const targetReference = 'Composition/comp-1';

    let resolveFetch: (value: ProvenanceResponse) => void = () => undefined;
    getResourceProvenance.mockImplementation(
      () =>
        new Promise<ProvenanceResponse>((resolve) => {
          resolveFetch = resolve;
        })
    );

    mockCart({
      items: [createCartItem({ targetReference, signed: true })],
      provenanceResetRevisions: { [targetReference]: 1 },
    });

    const { result } = renderHook(() => useProvenance(composition, []), {
      wrapper: createWrapper(),
    });

    expect(result.current.tteStatus).toBe('signed');
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(getResourceProvenance).toHaveBeenCalledTimes(1));
    expect(getResourceProvenance).toHaveBeenCalledWith(
      'Composition',
      'comp-1',
      expect.any(AbortSignal),
      undefined
    );

    await act(async () => {
      resolveFetch({
        statusCode: 200,
        message: 'ok',
        data: {
          exists: true,
          resourceType: 'Composition',
          resourceId: 'comp-1',
          targetReference,
          count: 1,
          provenance: [
            {
              id: 'prov-api',
              hasSignatureData: true,
              resource: {
                resourceType: 'Provenance',
                id: 'prov-api',
                signature: [{ data: 'signed-jws' }],
              },
            },
          ],
          currentVersionId: 'v1',
        },
        paging: emptyPaging,
      });
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.tteStatus).toBe('signed');
      expect(result.current.hasSignatureData).toBe(true);
    });
  });

  it('shows unsigned immediately on revision bump when cart item is unsigned', async () => {
    const composition = {
      resourceType: 'Composition',
      id: 'comp-1',
      status: 'final',
      meta: { versionId: 'v1' },
    };
    const targetReference = 'Composition/comp-1';

    getResourceProvenance.mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: {
        exists: true,
        resourceType: 'Composition',
        resourceId: 'comp-1',
        targetReference,
        count: 1,
        provenance: [
          {
            id: 'prov-unsigned',
            hasSignatureData: false,
            resource: {
              resourceType: 'Provenance',
              id: 'prov-unsigned',
              signature: [],
            },
          },
        ],
        currentVersionId: 'v1',
      },
      paging: emptyPaging,
    });

    mockCart({
      items: [createCartItem({ targetReference, signed: false })],
      provenanceResetRevisions: { [targetReference]: 1 },
    });

    const { result } = renderHook(() => useProvenance(composition, []), {
      wrapper: createWrapper(),
    });

    expect(result.current.tteStatus).toBe('unsigned');

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.tteStatus).toBe('unsigned');
      expect(result.current.hasSignatureData).toBe(false);
    });
  });

  it('stays checking on revision bump with no cart item until the fetch resolves', async () => {
    const composition = {
      resourceType: 'Composition',
      id: 'comp-1',
      status: 'final',
      meta: { versionId: 'v1' },
    };
    const targetReference = 'Composition/comp-1';

    let resolveFetch: (value: ProvenanceResponse) => void = () => undefined;
    getResourceProvenance.mockImplementation(
      () =>
        new Promise<ProvenanceResponse>((resolve) => {
          resolveFetch = resolve;
        })
    );

    mockCart({
      items: [],
      provenanceResetRevisions: { [targetReference]: 1 },
    });

    const { result } = renderHook(() => useProvenance(composition, []), {
      wrapper: createWrapper(),
    });

    expect(result.current.tteStatus).toBe('checking');
    expect(result.current.loading).toBe(true);

    await act(async () => {
      resolveFetch({
        statusCode: 200,
        message: 'ok',
        data: {
          exists: true,
          resourceType: 'Composition',
          resourceId: 'comp-1',
          targetReference,
          count: 1,
          provenance: [
            {
              id: 'prov-api',
              hasSignatureData: true,
              resource: {
                resourceType: 'Provenance',
                id: 'prov-api',
                signature: [{ data: 'signed-jws' }],
              },
            },
          ],
          currentVersionId: 'v1',
        },
        paging: emptyPaging,
      });
    });

    await waitFor(() => {
      expect(result.current.tteStatus).toBe('signed');
      expect(result.current.loading).toBe(false);
    });
  });

  it('prefers cart signed over checking even before a revision-driven fetch settles', async () => {
    const composition = {
      resourceType: 'Composition',
      id: 'comp-1',
      status: 'final',
      meta: { versionId: 'v1' },
    };
    const targetReference = 'Composition/comp-1';

    getResourceProvenance.mockImplementation(
      () => new Promise<ProvenanceResponse>(() => undefined)
    );

    mockCart({
      items: [createCartItem({ targetReference, signed: true })],
      provenanceResetRevisions: { [targetReference]: 2 },
    });

    const { result } = renderHook(() => useProvenance(composition, []), {
      wrapper: createWrapper(),
    });

    expect(result.current.loading).toBe(true);
    expect(result.current.tteStatus).toBe('signed');
  });

  it('shows signed immediately for a ServiceRequest target after revision bump', async () => {
    const serviceRequest = {
      resourceType: 'ServiceRequest',
      id: 'sr-1',
      status: 'active',
      meta: { versionId: 'v1' },
    };
    const targetReference = 'ServiceRequest/sr-1';

    getResourceProvenance.mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: {
        exists: true,
        resourceType: 'ServiceRequest',
        resourceId: 'sr-1',
        targetReference,
        count: 1,
        provenance: [
          {
            id: 'prov-sr',
            hasSignatureData: true,
            resource: {
              resourceType: 'Provenance',
              id: 'prov-sr',
              signature: [{ data: 'signed-jws' }],
            },
          },
        ],
        currentVersionId: 'v1',
      },
      paging: emptyPaging,
    });

    mockCart({
      items: [createCartItem({ targetReference, signed: true })],
      provenanceResetRevisions: { [targetReference]: 1 },
    });

    const { result } = renderHook(() => useProvenance(serviceRequest, []), {
      wrapper: createWrapper(),
    });

    expect(result.current.tteStatus).toBe('signed');
    await waitFor(() => expect(getResourceProvenance).toHaveBeenCalledTimes(1));
    expect(getResourceProvenance).toHaveBeenCalledWith(
      'ServiceRequest',
      'sr-1',
      expect.any(AbortSignal),
      undefined
    );
  });
});
