import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';

import { useIceClient } from '~/provider/ice-kit-provider';

import { provenanceSearchBundleHasSignature } from '../../utils/provenance-helpers';

const STALE_TIME_MS = 5 * 60 * 1000;

type UseHistoryVersionTteOptions = {
  enabled?: boolean;
  versionIds: string[];
};

/**
 * For each loaded history versionId, search Provenance by
 * `target=Type/id/_history/{versionId}` and map to signed-only status.
 * Unsigned / empty / failed → absent (no flag).
 */
export function useHistoryVersionTte(
  resourceType: string | null,
  resourceId: string | null,
  options: UseHistoryVersionTteOptions
) {
  const client = useIceClient();
  const versionIds = options.versionIds;
  const enabled =
    (options.enabled ?? true) &&
    Boolean(client.searchProvenanceByVersionTarget) &&
    Boolean(resourceType && resourceId) &&
    versionIds.length > 0;

  const queries = useQueries({
    queries: versionIds.map((versionId) => ({
      queryKey: ['fhir-provenance-by-version', resourceType, resourceId, versionId] as const,
      queryFn: ({ signal }: { signal?: AbortSignal }) =>
        client.searchProvenanceByVersionTarget!(resourceType!, resourceId!, versionId, signal),
      enabled,
      staleTime: STALE_TIME_MS,
    })),
  });

  const queryFingerprint = queries
    .map((result) => {
      if (result.isError) {
        return 'error';
      }
      if (!result.isSuccess) {
        return 'pending';
      }
      return provenanceSearchBundleHasSignature(result.data) ? 'signed' : 'unsigned';
    })
    .join('|');

  const signedByVersionId = useMemo(() => {
    const map = new Map<string, boolean>();
    const statuses = queryFingerprint.split('|');
    versionIds.forEach((versionId, index) => {
      map.set(versionId, statuses[index] === 'signed');
    });
    return map;
    // versionIds order must match queryFingerprint slots from the same render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versionIds.join(','), queryFingerprint]);

  return { signedByVersionId };
}
