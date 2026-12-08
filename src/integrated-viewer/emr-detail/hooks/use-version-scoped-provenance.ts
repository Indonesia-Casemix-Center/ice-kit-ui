import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, useCallback } from 'react';

import { useIceClient } from '~/provider/ice-kit-provider';

import {
  extractResourceVersionId,
  extractSignedProvenancesFromSearchBundle,
} from '../../utils/provenance-helpers';

import type { TteStatus } from './use-provenance';

const STALE_TIME_MS = 5 * 60 * 1000;

type UseVersionScopedProvenanceOptions = {
  enabled?: boolean;
};

/**
 * Resolve TTE for a specific resource version via
 * `Provenance?target=Type/id/_history/{versionId}`.
 * Used when reviewing a historical (or selected history) snapshot.
 */
export function useVersionScopedProvenance(
  targetResource: any,
  options?: UseVersionScopedProvenanceOptions
) {
  const client = useIceClient();
  const resourceType = targetResource?.resourceType as string | undefined;
  const resourceId = targetResource?.id as string | undefined;
  const versionId = extractResourceVersionId(targetResource);
  const enabled =
    (options?.enabled ?? true) &&
    Boolean(client.searchProvenanceByVersionTarget) &&
    Boolean(resourceType && resourceId && versionId);

  const query = useQuery({
    queryKey: ['fhir-provenance-by-version', resourceType, resourceId, versionId] as const,
    queryFn: ({ signal }) =>
      client.searchProvenanceByVersionTarget!(resourceType!, resourceId!, versionId!, signal),
    enabled,
    staleTime: STALE_TIME_MS,
  });

  const provenanceResources = useMemo(
    () => (query.isSuccess ? extractSignedProvenancesFromSearchBundle(query.data) : []),
    [query.isSuccess, query.data]
  );

  const hasSignatureData = provenanceResources.length > 0;
  const hasProvenance = hasSignatureData;

  const tteStatus = useMemo((): TteStatus => {
    if (!enabled) {
      return 'none';
    }
    if (query.isLoading || query.isFetching) {
      return 'checking';
    }
    if (hasSignatureData) {
      return 'signed';
    }
    // Historical review: no create flow — unsigned without "Buat TTE".
    return 'unsigned';
  }, [enabled, query.isLoading, query.isFetching, hasSignatureData]);

  const [signatureVerifyDialogOpen, setSignatureVerifyDialogOpen] = useState(false);

  const handleVerifySignature = useCallback(() => {
    if (hasSignatureData) {
      setSignatureVerifyDialogOpen(true);
    }
  }, [hasSignatureData]);

  const closeSignatureDialog = useCallback(() => {
    setSignatureVerifyDialogOpen(false);
  }, []);

  const refreshProvenanceAfterReset = useCallback(() => {
    setSignatureVerifyDialogOpen(false);
    void query.refetch();
  }, [query]);

  return {
    hasProvenance,
    hasSignatureData,
    tteStatus,
    contentChanged: false,
    provenanceResources,
    ensureSupported: false,
    signatureVerifyDialogOpen,
    handleVerifySignature,
    closeSignatureDialog,
    refreshProvenanceAfterReset,
  };
}
