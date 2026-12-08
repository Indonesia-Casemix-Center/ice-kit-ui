import { getResourcesByType, getPractitionerName } from './fhir-helpers';

function getTargetReference(resource: { resourceType?: string; id?: string } | null | undefined) {
  if (!resource?.id || !resource?.resourceType) {
    return null;
  }
  return `${resource.resourceType}/${resource.id}`;
}

function provenanceHasSignatureData(provenance: { signature?: Array<{ data?: string }> }): boolean {
  const data = provenance?.signature?.[0]?.data;
  return typeof data === 'string' && data.trim() !== '';
}

function provenanceSortKey(provenance: {
  recorded?: string;
  meta?: { lastUpdated?: string };
}): string {
  return provenance.meta?.lastUpdated || provenance.recorded || '';
}

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split('.');
    if (parts.length < 2) {
      return null;
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export type SigningLocation = {
  display: string | null;
  latitude: number;
  longitude: number;
};

function isValidCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Resolves signing location coordinates from Provenance.location → contained Location.
 */
export function extractSigningLocationFromProvenance(
  provenance:
    | {
        location?: { reference?: string; display?: string };
        contained?: Array<{
          id?: string;
          resourceType?: string;
          name?: string;
          position?: { latitude?: number; longitude?: number };
        }>;
      }
    | null
    | undefined
): SigningLocation | null {
  const locationRef = provenance?.location?.reference;
  if (!locationRef?.startsWith('#')) {
    return null;
  }

  const containedId = locationRef.slice(1);
  const containedLocation = provenance?.contained?.find(
    (resource) => resource.id === containedId && resource.resourceType === 'Location'
  );

  const latitude = containedLocation?.position?.latitude;
  const longitude = containedLocation?.position?.longitude;

  if (!isValidCoordinate(latitude) || !isValidCoordinate(longitude)) {
    return null;
  }

  return {
    display: provenance?.location?.display || containedLocation?.name || null,
    latitude,
    longitude,
  };
}

/**
 * Builds an OpenStreetMap embed URL for the given coordinates.
 */
export function buildMapEmbedUrl(latitude: number, longitude: number): string {
  const delta = 0.01;
  const bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta].join(',');

  const marker = `${latitude}%2C${longitude}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`;
}

/**
 * Decodes base64-encoded signature.data into the JWT string.
 */
export function decodeSignatureDataToJwt(signatureData: string): string | null {
  if (!signatureData || typeof signatureData !== 'string') {
    return null;
  }

  const trimmed = signatureData.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const jwt = atob(trimmed);
    if (jwt.split('.').length < 2) {
      return null;
    }
    return jwt;
  } catch {
    return null;
  }
}

/**
 * Decodes base64-encoded JWT from Provenance signature.data and extracts the kid claim.
 */
export function extractKidFromSignatureData(signatureData: string): string | null {
  const jwt = decodeSignatureDataToJwt(signatureData);
  if (!jwt) {
    return null;
  }

  const payload = decodeJwtPayload(jwt);
  const kid = payload?.kid;
  return typeof kid === 'string' && kid.trim() !== '' ? kid : null;
}

/**
 * Sort Provenance resources for a target: signed first, then latest recorded/lastUpdated.
 */
export function pickBestProvenanceMatches(provenanceResources: any[]): any[] {
  if (!provenanceResources?.length) {
    return [];
  }

  return [...provenanceResources].sort((left, right) => {
    const leftSigned = provenanceHasSignatureData(left);
    const rightSigned = provenanceHasSignatureData(right);
    if (leftSigned !== rightSigned) {
      return leftSigned ? -1 : 1;
    }

    const leftKey = provenanceSortKey(left);
    const rightKey = provenanceSortKey(right);
    return rightKey.localeCompare(leftKey);
  });
}

/**
 * Parse versionId from a FHIR history reference: `{Type}/{id}/_history/{versionId}`.
 * Returns null when the reference has no history segment.
 */
export function extractHistoryVersionId(
  reference: string | null | undefined,
  resourceType?: string,
  resourceId?: string
): string | null {
  if (!reference || typeof reference !== 'string') {
    return null;
  }

  const trimmed = reference.trim();
  if (!trimmed) {
    return null;
  }

  if (resourceType && resourceId) {
    const prefix = `${resourceType}/${resourceId}/_history/`;
    if (trimmed.startsWith(prefix)) {
      const rest = trimmed.slice(prefix.length);
      const versionId = rest.split('/')[0]?.trim();
      return versionId || null;
    }
    return null;
  }

  const marker = '/_history/';
  const idx = trimmed.indexOf(marker);
  if (idx < 0) {
    return null;
  }
  const versionId = trimmed
    .slice(idx + marker.length)
    .split('/')[0]
    ?.trim();
  return versionId || null;
}

export function extractResourceVersionId(resource: any | null | undefined): string | null {
  const versionId = resource?.meta?.versionId;
  if (typeof versionId !== 'string') {
    return null;
  }
  const trimmed = versionId.trim();
  return trimmed || null;
}

/**
 * Extract signed versionId from the best Provenance's target history reference.
 */
export function extractSignedVersionId(
  resource: { resourceType?: string; id?: string } | null | undefined,
  provenanceResources: any[]
): string | null {
  if (!resource?.resourceType || !resource?.id) {
    return null;
  }

  const best = pickBestProvenanceMatches(provenanceResources)[0];
  if (!best?.target || !Array.isArray(best.target)) {
    return null;
  }

  for (const target of best.target) {
    const targetRef = typeof target === 'string' ? target : target?.reference;
    const versionId = extractHistoryVersionId(targetRef, resource.resourceType, resource.id);
    if (versionId) {
      return versionId;
    }
  }

  return null;
}

export type HistoryVersionTteStatus = 'signed' | 'unsigned';

type ProvenanceSearchBundleLike =
  | {
      entry?: Array<{
        resource?: {
          resourceType?: string;
          signature?: Array<{ data?: string }>;
          [key: string]: unknown;
        };
      }>;
    }
  | null
  | undefined;

/**
 * Provenance resources from a FHIR search Bundle (resourceType Provenance only).
 */
export function extractProvenancesFromSearchBundle(bundle: ProvenanceSearchBundleLike): any[] {
  if (!bundle?.entry?.length) {
    return [];
  }

  return bundle.entry
    .map((entry) => entry.resource)
    .filter((resource): resource is NonNullable<typeof resource> => {
      if (!resource) {
        return false;
      }
      return !resource.resourceType || resource.resourceType === 'Provenance';
    });
}

/**
 * True when a Provenance search Bundle contains at least one Provenance with
 * non-empty signature[0].data (version-targeted TTE for history rows).
 */
export function provenanceSearchBundleHasSignature(bundle: ProvenanceSearchBundleLike): boolean {
  return extractProvenancesFromSearchBundle(bundle).some((resource) =>
    provenanceHasSignatureData(resource)
  );
}

/**
 * Signed Provenances from a version-target search Bundle (signature[0].data set).
 */
export function extractSignedProvenancesFromSearchBundle(
  bundle: ProvenanceSearchBundleLike
): any[] {
  return extractProvenancesFromSearchBundle(bundle).filter((resource) =>
    provenanceHasSignatureData(resource)
  );
}

function provenanceTargetsHistoryVersion(
  provenance: { target?: Array<string | { reference?: string }> },
  resourceType: string,
  resourceId: string,
  versionId: string
): boolean {
  if (!provenance?.target || !Array.isArray(provenance.target)) {
    return false;
  }

  for (const target of provenance.target) {
    const targetRef = typeof target === 'string' ? target : target?.reference;
    const targetVersionId = extractHistoryVersionId(targetRef, resourceType, resourceId);
    if (targetVersionId === versionId) {
      return true;
    }
  }

  return false;
}

function provenanceHasHistoryTargetForResource(
  provenance: { target?: Array<string | { reference?: string }> },
  resourceType: string,
  resourceId: string
): boolean {
  if (!provenance?.target || !Array.isArray(provenance.target)) {
    return false;
  }

  for (const target of provenance.target) {
    const targetRef = typeof target === 'string' ? target : target?.reference;
    if (extractHistoryVersionId(targetRef, resourceType, resourceId)) {
      return true;
    }
  }

  return false;
}

type ResolveHistoryVersionTteStatusOptions = {
  currentVersionId?: string | null;
};

/**
 * Resolve TTE status for a history list row by matching versionId against all
 * related Provenance targets (`Type/id/_history/{versionId}`).
 *
 * - signed when any matching Provenance has non-empty signature[0].data
 * - unsigned when a matching Provenance exists without signature data
 * - for the Current row only: also signed when a related Provenance has
 *   signature.data but no history-pinned target for this resource
 * - null when no Provenance targets that version
 */
export function resolveHistoryVersionTteStatus(
  resource: { resourceType?: string; id?: string } | null | undefined,
  versionId: string,
  provenanceResources: any[],
  options?: ResolveHistoryVersionTteStatusOptions
): HistoryVersionTteStatus | null {
  if (!resource?.resourceType || !resource?.id || !versionId?.trim()) {
    return null;
  }

  if (!provenanceResources?.length) {
    return null;
  }

  const trimmedVersionId = versionId.trim();
  let hasUnsignedMatch = false;

  for (const provenance of provenanceResources) {
    if (
      !provenanceTargetsHistoryVersion(
        provenance,
        resource.resourceType,
        resource.id,
        trimmedVersionId
      )
    ) {
      continue;
    }

    if (provenanceHasSignatureData(provenance)) {
      return 'signed';
    }

    hasUnsignedMatch = true;
  }

  if (hasUnsignedMatch) {
    return 'unsigned';
  }

  // Unversioned signed Provenance (target Type/id only) → attribute to Current row.
  const currentVersionId =
    (typeof options?.currentVersionId === 'string' && options.currentVersionId.trim()) ||
    extractResourceVersionId(resource);

  if (!currentVersionId || trimmedVersionId !== currentVersionId) {
    return null;
  }

  const hasUnversionedSigned = provenanceResources.some(
    (provenance) =>
      provenanceHasSignatureData(provenance) &&
      !provenanceHasHistoryTargetForResource(provenance, resource.resourceType!, resource.id!)
  );

  return hasUnversionedSigned ? 'signed' : null;
}

export type TteProvenanceVerdict =
  { kind: 'none' } | { kind: 'unsigned' } | { kind: 'signed'; contentChanged: boolean };

/**
 * Pick the Provenance resource used for signing / cart binding.
 * Prefers the newest unsigned Provenance; otherwise the best signed match.
 */
export function pickSigningProvenanceMatch(provenanceResources: any[]): any | undefined {
  if (!provenanceResources?.length) {
    return undefined;
  }

  const unsigned = provenanceResources.filter((prov) => !provenanceHasSignatureData(prov));
  if (unsigned.length > 0) {
    return pickBestProvenanceMatches(unsigned)[0];
  }

  return pickBestProvenanceMatches(provenanceResources)[0];
}

/**
 * Version-aware TTE verdict from a target resource + matched Provenances.
 *
 * Decision table:
 * - no Provenance → none (Buat TTE)
 * - any unsigned Provenance → unsigned (Belum TTE)
 * - signed + same/unknown version → signed, contentChanged=false (Sudah TTE)
 * - signed + both versions known and differ → signed, contentChanged=true (Sudah TTE + Ada perubahan)
 */
export function resolveTteProvenanceVerdict(
  resource: any | null | undefined,
  provenanceResources: any[],
  options?: { currentVersionId?: string | null }
): TteProvenanceVerdict {
  const resources = provenanceResources ?? [];
  if (!resources.length) {
    return { kind: 'none' };
  }

  const hasUnsigned = resources.some((prov) => !provenanceHasSignatureData(prov));
  if (hasUnsigned) {
    return { kind: 'unsigned' };
  }

  const matched = pickBestProvenanceMatches(resources);
  const currentVersion =
    (typeof options?.currentVersionId === 'string' && options.currentVersionId.trim()) ||
    extractResourceVersionId(resource);
  const signedVersion = extractSignedVersionId(resource, matched);
  const contentChanged = Boolean(
    currentVersion && signedVersion && currentVersion !== signedVersion
  );

  return { kind: 'signed', contentChanged };
}

function getPractitionerNameFromResourceFields(
  targetResource: any | null | undefined,
  fields: string[],
  bundleEntries: any = []
): string | null {
  if (!targetResource) return null;

  for (const field of fields) {
    const value = targetResource[field];
    if (!value) continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        const refStr = typeof item === 'string' ? item : item?.reference;
        if (refStr && !refStr.startsWith('Practitioner/') && !refStr.startsWith('Patient/')) {
          continue;
        }
        const name = getPractitionerName(item, bundleEntries);
        if (name) return name;
      }
    } else {
      const refStr = typeof value === 'string' ? value : value?.reference;
      if (refStr && !refStr.startsWith('Practitioner/') && !refStr.startsWith('Patient/')) {
        continue;
      }
      const name = getPractitionerName(value, bundleEntries);
      if (name) return name;
    }
  }

  return null;
}

/**
 * Resolves author or requester display from the target resource (no Provenance).
 * Resolution order: author → requester → performer → resultsInterpreter.
 */
export function getResourceAuthorOrRequesterDisplay(
  targetResource: any | null | undefined,
  bundleEntries: any = []
): string | null {
  return getPractitionerNameFromResourceFields(
    targetResource,
    ['author', 'requester', 'performer', 'resultsInterpreter'],
    bundleEntries
  );
}

/**
 * Resolves the signer display name from Provenance, matching resume-card "DIBUAT OLEH" logic.
 * Resolution order: signature.who → author agent → target resource signer fields.
 */
export function getProvenanceSignerDisplay(
  provenance: any | null | undefined,
  targetResource: any | null | undefined,
  bundleEntries: any = []
): string | null {
  const signatureWho = provenance?.signature?.[0]?.who;
  const fromSignature = getPractitionerName(signatureWho, bundleEntries);
  if (fromSignature) return fromSignature;

  const authorAgent = provenance?.agent?.find((agent: any) =>
    agent.type?.coding?.some((coding: any) => coding.code === 'author')
  );
  const fromAgent = getPractitionerName(authorAgent?.who, bundleEntries);
  if (fromAgent) return fromAgent;

  return getPractitionerNameFromResourceFields(
    targetResource,
    ['author', 'requester', 'performer', 'authenticator'],
    bundleEntries
  );
}

/**
 * Find Provenance resources for any FHIR resource
 */
export function findProvenanceForResource(resource: any, entriesOrEnc: any): any[] {
  const resourceReference = getTargetReference(resource);
  if (!resourceReference) return [];

  const resourceId = resource.id as string;
  const provenanceResources = getResourcesByType(entriesOrEnc, 'Provenance');

  const exactMatches: any[] = [];
  const fuzzyMatches: any[] = [];

  for (const prov of provenanceResources) {
    let exact = false;
    let fuzzy = false;

    if (Array.isArray(prov.target)) {
      for (const target of prov.target) {
        const targetRef = typeof target === 'string' ? target : target.reference;
        if (!targetRef) continue;

        if (targetRef === resourceReference) {
          exact = true;
          break;
        }

        if (
          targetRef.endsWith(`/${resourceId}`) ||
          targetRef.includes(`${resource.resourceType}/${resourceId}`)
        ) {
          fuzzy = true;
        }
      }
    }

    // Also match Provenances linked via entity.what (revinclude / mobile signing model).
    if (!exact && Array.isArray(prov.entity)) {
      for (const entity of prov.entity) {
        const whatRef = typeof entity?.what === 'string' ? entity.what : entity?.what?.reference;
        if (!whatRef) continue;

        if (whatRef === resourceReference) {
          exact = true;
          break;
        }

        if (
          whatRef.endsWith(`/${resourceId}`) ||
          whatRef.includes(`${resource.resourceType}/${resourceId}`)
        ) {
          fuzzy = true;
        }
      }
    }

    if (exact) {
      exactMatches.push(prov);
    } else if (fuzzy) {
      fuzzyMatches.push(prov);
    }
  }

  return pickBestProvenanceMatches(exactMatches.length > 0 ? exactMatches : fuzzyMatches);
}

/**
 * Returns true when the first Provenance resource has non-empty signature data.
 */
export function hasProvenanceSignatureData(provenanceResources: any[]): boolean {
  if (!provenanceResources?.length) {
    return false;
  }

  return provenanceResources.some((prov) => provenanceHasSignatureData(prov));
}

/**
 * Extract signature from Provenance resources
 */
export function extractSignatureFromProvenance(provenanceResources: any[]): string | null {
  if (!provenanceResources || provenanceResources.length === 0) return null;

  // Try to find signature from Provenance.signature array
  for (const prov of provenanceResources) {
    // Priority 1: Check Provenance.signature array for signature data
    if (prov.signature && Array.isArray(prov.signature) && prov.signature.length > 0) {
      // Find signature from Practitioner
      for (const sig of prov.signature) {
        // Check if signature has data (base64 encoded signature)
        if (sig.data) {
          const sigData = sig.data;
          if (typeof sigData === 'string' && sigData.trim() !== '') {
            // Return first 50 characters as preview of signature data
            return sigData.length > 50 ? `${sigData.substring(0, 50)}...` : sigData;
          }
        }
      }
    }

    // Priority 2: Check agent for Practitioner signature
    if (prov.agent && Array.isArray(prov.agent)) {
      for (const agent of prov.agent) {
        // Look for Practitioner in agent
        if (agent.who?.reference && agent.who.reference.includes('Practitioner')) {
          // If agent has signature, extract it
          if (agent.signature && Array.isArray(agent.signature) && agent.signature.length > 0) {
            const agentSig = agent.signature[0];
            if (agentSig.data && typeof agentSig.data === 'string' && agentSig.data.trim() !== '') {
              return agentSig.data.length > 50
                ? `${agentSig.data.substring(0, 50)}...`
                : agentSig.data;
            }
          }
          // If no signature data but has Practitioner reference, return reference as fallback
          if (!agent.signature) {
            return agent.who.display || agent.who.reference.split('/').pop() || null;
          }
        }
      }
    }
  }

  return null;
}

/**
 * Validate signature from Provenance
 */
export function validateProvenanceSignature(
  provenance: any,
  targetResource: any
): {
  isValid: boolean;
  signer: string | null;
  signedDate: string | null;
  signatureType: string | null;
  kid: string | null;
  message: string;
} {
  if (!provenance || !targetResource) {
    return {
      isValid: false,
      signer: null,
      signedDate: null,
      signatureType: null,
      kid: null,
      message: 'Provenance atau resource target tidak tersedia',
    };
  }

  // Check if Provenance targets this resource
  const resourceRef = getTargetReference(targetResource);
  const targets = provenance.target || [];
  const targetsResource = targets.some((t: any) => {
    const ref = typeof t === 'string' ? t : t.reference;
    return ref && resourceRef && (ref === resourceRef || ref.includes(targetResource.id));
  });

  if (!targetsResource) {
    return {
      isValid: false,
      signer: null,
      signedDate: null,
      signatureType: null,
      kid: null,
      message: `Provenance tidak menargetkan ${targetResource.resourceType} ini`,
    };
  }

  // Extract signature information
  const signatures = provenance.signature || [];
  if (signatures.length === 0) {
    return {
      isValid: false,
      signer: null,
      signedDate: null,
      signatureType: null,
      kid: null,
      message: 'Tidak ada signature ditemukan di Provenance',
    };
  }

  const firstSignature = signatures[0];
  const signer = firstSignature.who?.display || firstSignature.who?.reference || null;
  const signedDate = firstSignature.when || provenance.recorded || null;

  // Extract signature type: prefer display, fallback to code, or combine both
  const sigTypeObj = firstSignature.type?.[0];
  let signatureType: string | null = null;
  if (sigTypeObj) {
    const display = sigTypeObj.display;
    const code = sigTypeObj.code;
    if (display && code && display !== code) {
      signatureType = `${display} | ${code}`;
    } else {
      signatureType = display || code || null;
    }
  }

  const hasSignatureData = !!firstSignature.data;
  const kid =
    hasSignatureData && typeof firstSignature.data === 'string'
      ? extractKidFromSignatureData(firstSignature.data)
      : null;

  // Basic validation: check if signature data exists
  // Note: Full cryptographic validation should be done on backend
  const isValid = hasSignatureData && signer !== null;

  return {
    isValid,
    signer,
    signedDate,
    signatureType,
    kid,
    message: isValid
      ? 'Signature valid - Signature data tersedia dan signer teridentifikasi'
      : hasSignatureData
        ? 'Signature data tersedia tetapi signer tidak teridentifikasi'
        : 'Signature data tidak ditemukan',
  };
}
