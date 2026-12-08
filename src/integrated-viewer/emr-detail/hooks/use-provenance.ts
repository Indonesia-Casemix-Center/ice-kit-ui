import { useQuery } from '@tanstack/react-query';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { useTte } from '~/tte/use-tte';
import { useIceClient } from '~/provider/ice-kit-provider';
import { PROVENANCE_ENSURE_RESOURCE_TYPES } from '~/shared/types/provenance';

import { isSignableTteResource } from '../../utils/tte-signable-resources';
import { mergeProvenanceSources } from '../../utils/provenance-resolution';
import {
  extractResourceVersionId,
  findProvenanceForResource,
  pickBestProvenanceMatches,
  hasProvenanceSignatureData,
  resolveTteProvenanceVerdict,
  validateProvenanceSignature,
  extractSignatureFromProvenance,
  extractSignedProvenancesFromSearchBundle,
} from '../../utils/provenance-helpers';

export type TteStatus = 'checking' | 'creating' | 'none' | 'unsigned' | 'signed' | 'inCart';

const VERSION_FALLBACK_STALE_TIME_MS = 5 * 60 * 1000;

const EMPTY_PROVENANCE_STATE = {
  provenanceResources: [] as any[],
  hasProvenance: false,
  hasSignatureData: false,
  contentChanged: false,
  signature: null as string | null,
  validationResult: null as ReturnType<typeof validateProvenanceSignature> | null,
};

function canEnsureProvenance(resourceType: string | undefined): boolean {
  if (!resourceType) {
    return false;
  }
  return PROVENANCE_ENSURE_RESOURCE_TYPES.includes(
    resourceType as (typeof PROVENANCE_ENSURE_RESOURCE_TYPES)[number]
  );
}

export function useProvenance(targetResource: any, entriesOrEnc: any, encounterId?: string) {
  const client = useIceClient();
  const {
    items: cartItems,
    isItemSelected,
    highlightItem,
    openCart: openSigningCart,
    provenanceResetRevisions,
  } = useTte();
  const [signatureVerifyDialogOpen, setSignatureVerifyDialogOpen] = useState(false);
  const [apiProvenanceResources, setApiProvenanceResources] = useState<any[] | null>(null);
  const [apiCurrentVersionId, setApiCurrentVersionId] = useState<string | null>(null);
  const [forceApiProvenance, setForceApiProvenance] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastSeenResetRevisionRef = useRef<{ targetReference?: string; revision: number }>({
    revision: 0,
  });

  const resourceType = targetResource?.resourceType as string | undefined;
  const resourceId = targetResource?.id as string | undefined;
  const subjectReference =
    typeof targetResource?.subject?.reference === 'string'
      ? (targetResource.subject.reference as string)
      : undefined;
  const targetReference = resourceType && resourceId ? `${resourceType}/${resourceId}` : undefined;
  const ensureSupported =
    canEnsureProvenance(resourceType) && isSignableTteResource(targetResource);

  const resetRevision = targetReference ? (provenanceResetRevisions[targetReference] ?? 0) : 0;

  const bundleProvenanceResources = useMemo(() => {
    if (!targetResource || !entriesOrEnc) {
      return [];
    }
    return findProvenanceForResource(targetResource, entriesOrEnc);
  }, [targetResource, entriesOrEnc]);

  // Only refetch after cart sign/reset (forceApiProvenance). Do not scan every
  // unsigned document on page load — that was disabled intentionally.
  const shouldFetchFromApi = Boolean(
    forceApiProvenance && targetReference && resourceType && resourceId
  );

  useEffect(() => {
    if (!shouldFetchFromApi || !targetReference || !resourceType || !resourceId) {
      return undefined;
    }

    const abortController = new AbortController();
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setError(null);

    client
      .getResourceProvenance(resourceType, resourceId, abortController.signal, subjectReference)
      .then((response) => {
        if (abortController.signal.aborted) {
          return;
        }
        const resources = (response.data?.provenance ?? []).map((item) => item.resource);
        setApiProvenanceResources(resources);
        setApiCurrentVersionId(response.data?.currentVersionId ?? null);
        // Keep API result for merge, but end the forced-refresh loading window.
        setForceApiProvenance(false);
      })
      .catch((err: unknown) => {
        if (abortController.signal.aborted || (err as { aborted?: boolean })?.aborted) {
          return;
        }
        setApiProvenanceResources(null);
        setApiCurrentVersionId(null);
        setError(err instanceof Error ? err.message : 'Failed to fetch provenance');
        setForceApiProvenance(false);
      });

    return () => {
      abortController.abort();
    };
  }, [
    client,
    shouldFetchFromApi,
    targetReference,
    resourceType,
    resourceId,
    subjectReference,
    forceApiProvenance,
  ]);

  // When the target document changes, drop any in-flight forced refresh.
  useEffect(() => {
    setForceApiProvenance(false);
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setError(null);
  }, [targetReference]);

  // Force API refetch only when this resource's cart-reset revision bumps.
  useEffect(() => {
    if (!targetReference || resetRevision <= 0) {
      return;
    }

    const lastSeen = lastSeenResetRevisionRef.current;
    if (lastSeen.targetReference === targetReference && lastSeen.revision === resetRevision) {
      return;
    }

    lastSeenResetRevisionRef.current = { targetReference, revision: resetRevision };
    setForceApiProvenance(true);
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setError(null);
    setSignatureVerifyDialogOpen(false);
  }, [resetRevision, targetReference]);

  const baseProvenanceResources = useMemo(() => {
    // While a forced refresh is in flight, ignore the stale encounter bundle.
    // After it settles, merge API + bundle (API wins when bundle is unsigned-only).
    const raw =
      forceApiProvenance && apiProvenanceResources === null
        ? []
        : mergeProvenanceSources(bundleProvenanceResources, apiProvenanceResources);

    return pickBestProvenanceMatches(raw);
  }, [forceApiProvenance, apiProvenanceResources, bundleProvenanceResources]);

  const forceApiLoading = forceApiProvenance && apiProvenanceResources === null && error === null;
  const versionId = extractResourceVersionId(targetResource);
  const baseHasSignatureData = hasProvenanceSignatureData(baseProvenanceResources);

  // TEMPORARY(satusehat): version-pinned TTE signatures are not returned by
  // Provenance:entity or Provenance?target=Type/id. Remove this
  // Type/id/_history/{versionId} fallback after SatuSehat includes them
  // in the primary search.
  const versionFallbackEnabled =
    !forceApiLoading &&
    !baseHasSignatureData &&
    Boolean(client.searchProvenanceByVersionTarget) &&
    Boolean(resourceType && resourceId && versionId);

  const versionFallbackQuery = useQuery({
    queryKey: ['fhir-provenance-by-version', resourceType, resourceId, versionId] as const,
    queryFn: ({ signal }) =>
      client.searchProvenanceByVersionTarget!(resourceType!, resourceId!, versionId!, signal),
    enabled: versionFallbackEnabled,
    staleTime: VERSION_FALLBACK_STALE_TIME_MS,
  });

  const versionSignedProvenances = useMemo(
    () =>
      versionFallbackQuery.isSuccess
        ? extractSignedProvenancesFromSearchBundle(versionFallbackQuery.data)
        : [],
    [versionFallbackQuery.isSuccess, versionFallbackQuery.data]
  );

  const provenanceResources = useMemo(() => {
    if (versionSignedProvenances.length === 0) {
      return baseProvenanceResources;
    }
    return pickBestProvenanceMatches([...baseProvenanceResources, ...versionSignedProvenances]);
  }, [baseProvenanceResources, versionSignedProvenances]);

  const versionFallbackLoading =
    versionFallbackEnabled && (versionFallbackQuery.isLoading || versionFallbackQuery.isFetching);
  const loading = forceApiLoading || versionFallbackLoading;

  const provenanceData = useMemo(() => {
    if (!targetResource) {
      return EMPTY_PROVENANCE_STATE;
    }

    const signature = extractSignatureFromProvenance(provenanceResources);
    const hasProvenance = provenanceResources.length > 0;
    const hasSignatureData = hasProvenanceSignatureData(provenanceResources);
    const verdict = resolveTteProvenanceVerdict(targetResource, provenanceResources, {
      currentVersionId: apiCurrentVersionId,
    });
    const contentChanged = verdict.kind === 'signed' ? verdict.contentChanged : false;
    const validationResult =
      provenanceResources.length > 0
        ? validateProvenanceSignature(provenanceResources[0], targetResource)
        : null;

    return {
      provenanceResources,
      hasProvenance,
      hasSignatureData,
      contentChanged,
      signature,
      validationResult,
    };
  }, [provenanceResources, targetResource, apiCurrentVersionId]);

  const cartItem = useMemo(
    () => cartItems.find((item) => item.targetReference === targetReference),
    [cartItems, targetReference]
  );

  const inCart = useMemo(
    () => Boolean(targetReference && isItemSelected(targetReference)),
    [targetReference, isItemSelected]
  );

  const tteStatus = useMemo((): TteStatus => {
    if (cartItem?.ensuringProvenance) {
      return 'creating';
    }
    // Cart is authoritative after sign/reset — never block the label on Memeriksa
    // when the drawer already knows the outcome (and sync may lag the FHIR bundle).
    if (cartItem?.signed) {
      return 'signed';
    }
    if (loading) {
      // Reset / unsigned refresh: cart item exists but is not signed yet.
      if (cartItem) {
        return 'unsigned';
      }
      return 'checking';
    }
    if (provenanceData.hasSignatureData) {
      return 'signed';
    }
    if (inCart) {
      return 'inCart';
    }
    if (!provenanceData.hasProvenance && ensureSupported) {
      return 'none';
    }
    if (!provenanceData.hasSignatureData) {
      return 'unsigned';
    }
    return 'signed';
  }, [
    loading,
    cartItem,
    provenanceData.hasProvenance,
    provenanceData.hasSignatureData,
    inCart,
    ensureSupported,
  ]);

  const contentChanged = useMemo(() => {
    if (tteStatus !== 'signed') {
      return false;
    }
    return provenanceData.contentChanged || Boolean(cartItem?.contentChanged);
  }, [tteStatus, provenanceData.contentChanged, cartItem?.contentChanged]);

  const openCartForResource = useCallback(() => {
    if (!targetReference) {
      return;
    }

    highlightItem(targetReference);
    openSigningCart();
  }, [highlightItem, openSigningCart, targetReference]);

  const handleCreateTte = useCallback(() => {
    openCartForResource();
  }, [openCartForResource]);

  const handleOpenSigningQr = useCallback(() => {
    openCartForResource();
  }, [openCartForResource]);

  const handleOpenCart = useCallback(() => {
    openCartForResource();
  }, [openCartForResource]);

  const handleVerifySignature = () => {
    if (provenanceData.provenanceResources.length > 0 && provenanceData.hasSignatureData) {
      setSignatureVerifyDialogOpen(true);
    }
  };

  const closeSignatureDialog = () => {
    setSignatureVerifyDialogOpen(false);
  };

  const refreshProvenanceAfterReset = useCallback(() => {
    setForceApiProvenance(true);
    setApiProvenanceResources(null);
    setApiCurrentVersionId(null);
    setSignatureVerifyDialogOpen(false);
  }, []);

  return {
    ...provenanceData,
    contentChanged,
    tteStatus,
    loading,
    creating: cartItem?.ensuringProvenance ?? false,
    error,
    ensureSupported,
    signatureVerifyDialogOpen,
    handleCreateTte,
    handleOpenSigningQr,
    handleOpenCart,
    handleVerifySignature,
    closeSignatureDialog,
    refreshProvenanceAfterReset,
  };
}
