/** FHIR search Bundle returned by `GET /fhir/Provenance?target=...` (raw, not wrapped). */
export type ProvenanceSearchBundle = {
  resourceType?: string;
  type?: string;
  total?: number;
  entry?: Array<{
    fullUrl?: string;
    resource?: {
      resourceType?: string;
      id?: string;
      signature?: Array<{ data?: string }>;
      target?: Array<string | { reference?: string }>;
      [key: string]: unknown;
    };
  }>;
};

export type ProvenanceSummary = {
  id: string;
  recorded?: string;
  hasSignatureData: boolean;
  signer?: string | null;
  signedDate?: string | null;
  signatureType?: string | null;
  resource: Record<string, unknown>;
};

export type ResourceProvenanceResult = {
  exists: boolean;
  created?: boolean;
  resourceType: string;
  resourceId: string;
  /** @deprecated Use resourceId for Composition targets */
  compositionId?: string;
  targetReference: string;
  count: number;
  provenance: ProvenanceSummary[];
  /** Current resource meta.versionId from revinclude match entry */
  currentVersionId?: string | null;
  /** From best Provenance target history segment */
  signedVersionId?: string | null;
  /** true when both versions known and differ */
  contentChanged?: boolean;
};

/** @deprecated Use ResourceProvenanceResult */
export type CompositionProvenanceResult = ResourceProvenanceResult;

export const PROVENANCE_ENSURE_RESOURCE_TYPES = [
  'Composition',
  'ServiceRequest',
  'DocumentReference',
  'DiagnosticReport',
] as const;

export type ProvenanceEnsureResourceType = (typeof PROVENANCE_ENSURE_RESOURCE_TYPES)[number];
