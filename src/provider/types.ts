import type { ReactNode } from 'react';
import type { ClaimDetail } from '~/shared/types/claim';
import type { CommonResponse } from '~/shared/types/common';
import type { ProvenanceSearchBundle, ResourceProvenanceResult } from '~/shared/types/provenance';

// ----------------------------------------------------------------------

/** Minimal HTTP request function; satisfied by an axios instance's `request` or `createFetchRequest()`. */
export type IceRequestConfig = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  params?: Record<string, unknown>;
  data?: unknown;
  responseType?: 'json' | 'blob';
  signal?: AbortSignal;
};

export type IceRequest = <T = unknown>(config: IceRequestConfig) => Promise<{ data: T }>;

export class IceClientError extends Error {
  status?: number;

  code?: string;

  aborted: boolean;

  constructor(message: string, opts: { status?: number; code?: string; aborted?: boolean } = {}) {
    super(message);
    this.name = 'IceClientError';
    this.status = opts.status;
    this.code = opts.code;
    this.aborted = Boolean(opts.aborted);
  }
}

// ----------------------------------------------------------------------

export type FhirBundle = {
  resourceType: string;
  entry?: Array<{ fullUrl?: string; resource?: any }>;
  total?: number;
  [key: string]: any;
};

/** Any FHIR resource; narrow on `resourceType` at the call site. */
export type FhirResource = { resourceType: string; id?: string; [key: string]: any };

export type FhirHistoryBundle = {
  resourceType: 'Bundle';
  type: 'history';
  total?: number;
  entry?: Array<{
    fullUrl?: string;
    resource?: {
      resourceType: string;
      id?: string;
      meta?: { versionId?: string; lastUpdated?: string };
      [key: string]: unknown;
    };
  }>;
  link?: Array<{ relation: string; url: string }>;
};

export type ImagingStudyRenderedParams = {
  studyUid: string;
  seriesUid: string;
  instanceUid: string;
};

/** Everything the viewer needs from a backend. Implement it yourself or use `createIceClient`. */
export interface IceClient {
  getEncounterEverything(encounterId: string, signal?: AbortSignal): Promise<FhirBundle>;
  getClaimDetailBySep?(sep: string, signal?: AbortSignal): Promise<CommonResponse<ClaimDetail>>;
  getPatientById?(patientId: string): Promise<FhirResource>;
  searchEncountersBySubject(patientId: string): Promise<FhirBundle>;
  searchCoverageEligibilityResponseBySep(sep: string): Promise<FhirBundle>;
  getFhirResourceHistory(
    resourceType: string,
    resourceId: string,
    signal?: AbortSignal,
    searchParams?: Record<string, string> | URLSearchParams
  ): Promise<FhirHistoryBundle>;
  fetchFhirHistoryPage(nextUrl: string, signal?: AbortSignal): Promise<FhirHistoryBundle>;
  getFhirResourceVersion(
    resourceType: string,
    resourceId: string,
    versionId: string,
    signal?: AbortSignal
  ): Promise<unknown>;
  /** Provenance search pinned to one resource version (`Type/id/_history/{versionId}`). Optional. */
  searchProvenanceByVersionTarget?(
    resourceType: string,
    resourceId: string,
    versionId: string,
    signal?: AbortSignal
  ): Promise<ProvenanceSearchBundle>;
  getResourceProvenance(
    resourceType: string,
    resourceId: string,
    signal?: AbortSignal,
    subject?: string
  ): Promise<CommonResponse<ResourceProvenanceResult>>;
  ensureResourceProvenance(
    resourceType: string,
    resourceId: string,
    signal?: AbortSignal,
    subject?: string,
    parentProvenanceId?: string
  ): Promise<CommonResponse<ResourceProvenanceResult>>;
  getImagingStudiesByIdentifier(params: { system: string; value: string }): Promise<FhirResource[]>;
  getImagingStudyRendered(params: ImagingStudyRenderedParams): Promise<Blob>;
  getImagingStudyDicom(params: ImagingStudyRenderedParams, signal?: AbortSignal): Promise<Blob>;
  /** API root used for direct DICOM (WADO-URI) requests, absolute or root-relative, e.g. `/api`. */
  baseUrl?: string;
  /** WADO-RS root (e.g. `/api/imaging-study/dicom-web`). */
  dicomWebRoot?: string;
  /** Extra headers for direct DICOM/PDF fetches (the client's own requests handle auth themselves). */
  getAuthHeaders?(): Record<string, string>;
  /** Send cookies on direct DICOM/PDF fetches. */
  withCredentials?: boolean;
}

// ----------------------------------------------------------------------

export type IceCacheOptions = {
  /** Persist claim detail + encounter bundles in sessionStorage (contains PHI). Default false. */
  encounterBundles?: boolean;
  /** Override the session storage backend. */
  sessionStorage?: Storage;
};

/** Overall claim-confidence result handed to `onConfidenceComputed`. */
export type ConfidenceSummary = {
  percentage: number;
  passed: number;
  total: number;
  status: 'success' | 'warning' | 'error';
};

export type IceLabels = Record<string, string>;

// ----------------------------------------------------------------------

/** One entry of the host's TTE (e-signature) cart, as shown by the library. */
export type TteCartItem = {
  /** `ResourceType/id` of the signable resource. */
  targetReference: string;
  resourceType?: string;
  title?: string;
  encounterId?: string;
  ensuringProvenance?: boolean;
  signed?: boolean;
  contentChanged?: boolean;
  [key: string]: unknown;
};

/** Encounter bundle handed to the host so it can build its own signing cart. */
export type TteSyncedEncounter = {
  encounterId: string;
  bundle: unknown;
  groupMeta: { label: string; sortKey: number };
};

/**
 * Optional bridge to the host app's TTE signing cart. The library only lists cart state and
 * lets the user jump to the related resource; signing itself stays in the host.
 */
export type TteAdapter = {
  /** Master switch (replaces the FE `isTteSigningEnabled` flag). Default false. */
  enabled?: boolean;
  items?: TteCartItem[];
  isItemSelected?: (targetReference: string) => boolean;
  highlightItem?: (targetReference: string) => void;
  /** Open the host's cart UI. */
  openCart?: () => void;
  /** Bumps per resource when the host reset its provenance, forcing a refetch. */
  provenanceResetRevisions?: Record<string, number>;
  /** Called when the user picks a cart item; default scrolls to the resource anchor. */
  onJumpToResource?: (item: TteCartItem) => void;
  /** Shows per-resource "add to cart" buttons when provided; the host owns the state. */
  onToggleResource?: (resource: any, selected: boolean) => void;
  /** Receives the loaded encounters so the host can build its cart. */
  syncEncounters?: (encounters: TteSyncedEncounter[]) => void;
  renderItemActions?: (item: TteCartItem) => ReactNode;
  /** Extra actions in the signature dialog footer (e.g. the host's "reset provenance" button). */
  renderSignatureActions?: (ctx: TteSignatureActionsContext) => ReactNode;
};

export type TteSignatureActionsContext = {
  resourceType: string;
  resourceId: string;
  subject?: string;
  provenance: unknown;
  /** Call after the host action succeeded: refreshes provenance and closes the dialog. */
  onDone: () => void;
};

export type IceKitConfig = {
  client: IceClient;
  labels?: Partial<IceLabels>;
  locale?: string;
  currency?: string;
  /**
   * Look of the viewer. `'light'` (default) / `'dark'` scope the claims-console theme to the library
   * subtree; `'inherit'` uses the host's MUI theme.
   */
  theme?: 'light' | 'dark' | 'inherit';
  cache?: IceCacheOptions;
  /** Optional bridge to the host's TTE signing cart. */
  tte?: TteAdapter;
  /** Facility codes (`kode_rs`) where TTE counts as mandatory in the claim-confidence score. */
  tteMandatoryFacilityCodes?: string[];
  /** Called when claim confidence is (re)computed, e.g. so the host can cache it. */
  onConfidenceComputed?: (sep: string, result: ConfidenceSummary) => void;
  /** Called for transient messages the library would otherwise toast. */
  onNotify?: (message: string, severity: 'success' | 'info' | 'warning' | 'error') => void;
  /** Render a link (e.g. with your router). Default renders `<a href>`. */
  renderLink?: (props: { href: string; children: ReactNode; className?: string }) => ReactNode;
};
