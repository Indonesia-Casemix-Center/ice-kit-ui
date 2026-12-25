import { it, vi, expect, describe, beforeEach } from 'vitest';
import { act, waitFor, renderHook } from '@testing-library/react';

import { useEncounterData } from './use-encounter-data';

const getEncounterEverything = vi.fn();
const client = { getEncounterEverything } as any;

describe('useEncounterData with fetchEncounterBundles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses the batch override, skips per-id calls, and lists failed ids', async () => {
    const fetchEncounterBundles = vi.fn().mockResolvedValue({
      bundles: [{ resourceType: 'Bundle', id: 'b1' }],
      failedIds: ['missing-id'],
    });
    const onLoadError = vi.fn();

    const { result } = renderHook(() =>
      useEncounterData({
        client,
        autoFetch: true,
        fetchStrategy: async () =>
          ({
            sep: '',
            kode_rs: '',
            nama_pasien: '',
            satusehat_patient: 'Patient/p1',
            satusehat_encounter: ['enc1', 'missing-id'],
          }) as any,
        fetchEncounterBundles,
        onLoadError,
      })
    );

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(fetchEncounterBundles).toHaveBeenCalledWith(['enc1', 'missing-id']);
    expect(getEncounterEverything).not.toHaveBeenCalled();
    expect(result.current.encounterEverythings).toHaveLength(1);
    expect(result.current.error).toContain('missing-id');
    expect(onLoadError).not.toHaveBeenCalled();
  });

  it('loads only the encounters listed on the claim', async () => {
    getEncounterEverything.mockResolvedValue({
      resourceType: 'Bundle',
      entry: [
        {
          resource: {
            resourceType: 'Encounter',
            serviceProvider: { reference: 'Organization/o1' },
          },
        },
      ],
    });

    const { result } = renderHook(() =>
      useEncounterData({
        client,
        autoFetch: true,
        fetchStrategy: async () =>
          ({
            sep: '',
            kode_rs: '',
            nama_pasien: '',
            satusehat_patient: 'Patient/p1',
            satusehat_encounter: ['enc1'],
          }) as any,
      })
    );

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(getEncounterEverything.mock.calls.map((call) => call[0])).toEqual(['enc1']);
    expect(result.current.encounterEverythings).toHaveLength(1);
  });

  it('calls onLoadError when the batch fetch throws', async () => {
    const error = new Error('boom');
    const fetchEncounterBundles = vi.fn().mockRejectedValue(error);
    const onLoadError = vi.fn();

    const { result } = renderHook(() =>
      useEncounterData({
        client,
        autoFetch: true,
        fetchStrategy: async () =>
          ({
            sep: '',
            kode_rs: '',
            nama_pasien: '',
            satusehat_encounter: ['enc1'],
          }) as any,
        fetchEncounterBundles,
        onLoadError,
      })
    );

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(onLoadError).toHaveBeenCalledWith(error);
    expect(result.current.error).toBe('Failed to fetch encounter data');
  });

  it('exposes refetch that uses the same override', async () => {
    const fetchEncounterBundles = vi
      .fn()
      .mockResolvedValueOnce({ bundles: [{ id: '1' }], failedIds: [] })
      .mockResolvedValueOnce({ bundles: [{ id: '1' }, { id: '2' }], failedIds: [] });

    const { result } = renderHook(() =>
      useEncounterData({
        client,
        autoFetch: true,
        fetchStrategy: async () =>
          ({
            sep: '',
            kode_rs: '',
            nama_pasien: '',
            satusehat_encounter: ['enc1'],
          }) as any,
        fetchEncounterBundles,
      })
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.encounterEverythings).toHaveLength(1);

    await act(async () => {
      await result.current.refetch();
    });

    expect(fetchEncounterBundles).toHaveBeenCalledTimes(2);
    expect(result.current.encounterEverythings).toHaveLength(2);
  });
});
