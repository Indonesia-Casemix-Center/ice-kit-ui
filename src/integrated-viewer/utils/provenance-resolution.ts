import {
  findProvenanceForResource,
  pickBestProvenanceMatches,
  pickSigningProvenanceMatch,
  getProvenanceSignerDisplay,
  hasProvenanceSignatureData,
  resolveTteProvenanceVerdict,
  getResourceAuthorOrRequesterDisplay,
} from './provenance-helpers';

export type ResolvedProvenanceState = {
  signed: boolean;
  contentChanged: boolean;
  provenanceId: string | null;
  signerDisplay?: string;
};

export function shouldFetchProvenanceFromApi(provenanceResources: unknown[]): boolean {
  const hasBundleMatch = provenanceResources.length > 0;
  const bundleHasUnsignedOnly = hasBundleMatch && !hasProvenanceSignatureData(provenanceResources);
  return !hasBundleMatch || bundleHasUnsignedOnly;
}

export function mergeProvenanceSources(
  bundleProvenance: unknown[],
  apiProvenance: unknown[] | null
): unknown[] {
  const hasBundleMatch = bundleProvenance.length > 0;
  const bundleHasUnsignedOnly = hasBundleMatch && !hasProvenanceSignatureData(bundleProvenance);

  if (hasBundleMatch && !bundleHasUnsignedOnly) {
    return pickBestProvenanceMatches(bundleProvenance);
  }

  const merged = apiProvenance ?? bundleProvenance;
  return pickBestProvenanceMatches(merged);
}

export function resolveProvenanceState(
  provenanceResources: unknown[],
  targetResource: Record<string, unknown>,
  bundle: unknown,
  options?: { currentVersionId?: string | null; contentChanged?: boolean | null }
): ResolvedProvenanceState {
  const hasProvenance = provenanceResources.length > 0;
  const verdict = resolveTteProvenanceVerdict(targetResource, provenanceResources as any[], {
    currentVersionId: options?.currentVersionId,
  });
  const signed = verdict.kind === 'signed';
  const contentChanged =
    typeof options?.contentChanged === 'boolean'
      ? options.contentChanged
      : verdict.kind === 'signed'
        ? verdict.contentChanged
        : false;
  const activeProvenance = pickSigningProvenanceMatch(provenanceResources as any[]) as
    { id?: string } | undefined;
  const provenanceId = activeProvenance?.id ?? null;
  const signerDisplay = hasProvenance
    ? (getProvenanceSignerDisplay(activeProvenance, targetResource, bundle) ?? undefined)
    : (getResourceAuthorOrRequesterDisplay(targetResource, bundle) ?? undefined);

  return { signed, contentChanged, provenanceId, signerDisplay };
}

export async function fetchResolvedProvenanceState(
  resourceType: string,
  resourceId: string,
  targetResource: Record<string, unknown>,
  bundle: unknown,
  signal?: AbortSignal
): Promise<ResolvedProvenanceState> {
  const bundleProvenance = findProvenanceForResource(targetResource, bundle);
  return resolveProvenanceState(bundleProvenance, targetResource, bundle);
}
