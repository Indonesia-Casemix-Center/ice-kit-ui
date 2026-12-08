import { render, screen } from '@testing-library/react';
import { it, vi, expect, describe, beforeEach } from 'vitest';

import { IceKitProvider } from '~/provider/ice-kit-provider';

import { ResourceHistoryPanel } from './resource-history-panel';

vi.mock('../hooks/use-fhir-resource-history', () => ({
  useFhirResourceHistory: vi.fn(),
}));

vi.mock('../hooks/use-history-version-tte', () => ({
  useHistoryVersionTte: vi.fn(),
}));

vi.mock('~/shared/format-time', () => ({
  fDateTime: (value: string) => value,
}));

import { useHistoryVersionTte } from '../hooks/use-history-version-tte';
import { useFhirResourceHistory } from '../hooks/use-fhir-resource-history';

describe('ResourceHistoryPanel TTE flags', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useFhirResourceHistory).mockReturnValue({
      entries: [
        {
          versionId: 'version-signed',
          lastUpdated: '2026-10-28T01:36:00Z',
          resource: {
            resourceType: 'Composition',
            id: 'comp-1',
            meta: { versionId: 'version-signed' },
          },
          isCurrent: true,
        },
        {
          versionId: 'version-plain',
          lastUpdated: '2026-10-27T03:44:00Z',
          resource: {
            resourceType: 'Composition',
            id: 'comp-1',
            meta: { versionId: 'version-plain' },
          },
          isCurrent: false,
        },
      ],
      total: 2,
      isLoading: false,
      isFetching: false,
      isFetchingNextPage: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      error: null,
      refetch: vi.fn(),
    } as any);

    vi.mocked(useHistoryVersionTte).mockReturnValue({
      signedByVersionId: new Map([
        ['version-signed', true],
        ['version-plain', false],
      ]),
    });
  });

  it('shows Sudah TTE only on signed versions', () => {
    render(
      <IceKitProvider client={{} as any}>
        <ResourceHistoryPanel
          resourceType="Composition"
          resourceId="comp-1"
          sourcePayload={{
            resourceType: 'Composition',
            id: 'comp-1',
            meta: { versionId: 'version-signed' },
          }}
          context={{}}
          selectedVersionId={null}
          onSelectVersion={vi.fn()}
          onClose={vi.fn()}
          onOpenRaw={vi.fn()}
        />
      </IceKitProvider>
    );

    expect(screen.getByText('Sudah TTE')).toBeTruthy();
    expect(screen.getAllByText('Sudah TTE')).toHaveLength(1);
    expect(screen.queryByText('Belum TTE')).toBeNull();
    expect(screen.queryByText('Buat TTE')).toBeNull();
    expect(screen.getByText('Current')).toBeTruthy();
  });
});
