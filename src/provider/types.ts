import type { ReactNode } from 'react';
import type { ClaimDetail } from '~/shared/types/claim';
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

/**
 * Everything the viewer needs from a backend. Implement it yourself or use `createIceClient`.
 *
 * Methods are grouped by what they depend on:
 *  1. FHIR R4 resources: the response is, or wraps, a FHIR resource/Bundle.
 *  2. Non-FHIR: console-specific data or binary media; no FHIR resource involved.
 */
export interface IceClient {
  // ---- 1. FHIR R4 -------------------------------------------------------

  /** Raw FHIR: `GET /fhir/Encounter/{id}/$everything` -> Bundle. */
  getEncounterEverything(encounterId: string, signal?: AbortSignal): Promise<FhirBundle>;
  /** Raw FHIR: `GET /fhir/patient/{id}` -> Patient. Optional. */
  getPatientById?(patientId: string): Promise<FhirResource>;
  /** Raw FHIR: `GET /fhir/encounter?subject=` -> searchset Bundle. */
  searchEncountersBySubject(patientId: string): Promise<FhirBundle>;
  /** Raw FHIR: `GET /fhir/CoverageEligibilityResponse?identifier=` -> searchset Bundle. */
  searchCoverageEligibilityResponseBySep(sep: string): Promise<FhirBundle>;
  /** Raw FHIR: `GET /fhir/{Type}/{id}/_history` -> history Bundle. */
  getFhirResourceHistory(
    resourceType: string,
    resourceId: string,
    signal?: AbortSignal,
    searchParams?: Record<string, string> | URLSearchParams
  ): Promise<FhirHistoryBundle>;
  /** Raw FHIR: follows a history Bundle `link.next`. */
  fetchFhirHistoryPage(nextUrl: string, signal?: AbortSignal): Promise<FhirHistoryBundle>;
  /** Raw FHIR: `GET /fhir/{Type}/{id}/_history/{vid}` -> the resource version (vread). */
  getFhirResourceVersion(
    resourceType: string,
    resourceId: string,
    versionId: string,
    signal?: AbortSignal
  ): Promise<unknown>;
  /** Raw FHIR: `GET /fhir/Provenance?target=Type/id/_history/{vid}` -> searchset Bundle. Optional. */
  searchProvenanceByVersionTarget?(
    resourceType: string,
    resourceId: string,
    versionId: string,
    signal?: AbortSignal
  ): Promise<ProvenanceSearchBundle>;
  /**
   * FHIR-backed: `GET /fhir/{Type}/{id}/provenance`. Describes the FHIR `Provenance` of a FHIR
   * resource. Your backend may wrap it in any envelope; return the unwrapped result (see
   * `createIceClient`'s `unwrap`). The viewer reads only `provenance[].resource` (raw FHIR
   * Provenance) and `currentVersionId`.
   */
  getResourceProvenance(
    resourceType: string,
    resourceId: string,
    signal?: AbortSignal,
    subject?: string
  ): Promise<ResourceProvenanceResult | null>;
  /** FHIR-backed: `POST /fhir/{Type}/{id}/provenance` (creates a FHIR Provenance). */
  ensureResourceProvenance(
    resourceType: string,
    resourceId: string,
    signal?: AbortSignal,
    subject?: string,
    parentProvenanceId?: string
  ): Promise<ResourceProvenanceResult | null>;
  /** Raw FHIR: `GET /imaging-study` -> Bundle of ImagingStudy (unwrapped to resources). */
  getImagingStudiesByIdentifier(params: { system: string; value: string }): Promise<FhirResource[]>;

  // ---- 2. Non-FHIR ------------------------------------------------------

  /**
   * Console model, not FHIR: `GET /claims/{sep}/detail`. Return the unwrapped `ClaimDetail`
   * (your envelope, if any, is removed by `createIceClient`'s `unwrap`). Optional. The viewer
   * requires `satusehat_encounter: string[]`; see docs/guide/api-dependencies.md for the rest.
   */
  getClaimDetailBySep?(sep: string, signal?: AbortSignal): Promise<ClaimDetail | null>;
  /** Binary, not FHIR: `GET /imaging-study/rendered` -> image Blob. */
  getImagingStudyRendered(params: ImagingStudyRenderedParams): Promise<Blob>;
  /** Binary, not FHIR: `GET /imaging-study/dicom` -> DICOM Blob. */
  getImagingStudyDicom(params: ImagingStudyRenderedParams, signal?: AbortSignal): Promise<Blob>;
  /** API root used for direct DICOM (WADO-URI) requests, absolute or root-relative, e.g. `/api`. */
  baseUrl?: string;
  /** WADO-RS (DICOMweb, not FHIR) root, e.g. `/api/imaging-study/dicom-web`. */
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
