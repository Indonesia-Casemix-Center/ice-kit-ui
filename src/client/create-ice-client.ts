import type { ClaimDetail } from '~/shared/types/claim';
import type { CommonResponse } from '~/shared/types/common';
import type { ResourceProvenanceResult } from '~/shared/types/provenance';
import type {
  IceClient,
  IceRequest,
  FhirBundle,
  FhirResource,
  FhirHistoryBundle,
} from '~/provider/types';

import { endpoints } from './endpoints';

// ----------------------------------------------------------------------

/**
 * Rewrite an absolute or relative FHIR history `link.next` URL to a console-relative
 * `/fhir/{Type}/{id}/_history?...` path. Returns null if the URL cannot be mapped safely.
 */
export function rewriteFhirHistoryNextUrl(nextUrl: string): string | null {
  try {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://localhost';
    const parsed = new URL(nextUrl, base);
    const match = parsed.pathname.match(/(?:\/fhir-r4\/v1|\/fhir)\/([^/]+)\/([^/]+)\/_history\/?$/);
    if (!match) {
      return null;
    }
    const [, resourceType, resourceId] = match;
    return `${endpoints.history(decodeURIComponent(resourceType), decodeURIComponent(resourceId))}${parsed.search}`;
  } catch {
    return null;
  }
}

/**
 * Maps YOUR backend's response (with whatever envelope it has) to the payload the viewer needs.
 * Defaults assume the console envelope `{ statusCode, message, data, paging }`.
 */
export type IceUnwrap<TClaimRes, TProvRes> = {
  claimDetail?: (res: TClaimRes) => ClaimDetail | null | undefined;
  provenance?: (res: TProvRes) => ResourceProvenanceResult | null | undefined;
};

const defaultUnwrap = (res: any) => res?.data ?? null;

export type CreateIceClientOptions<
  TClaimRes = CommonResponse<ClaimDetail>,
  TProvRes = CommonResponse<ResourceProvenanceResult>,
> = {
  request: IceRequest;
  /** Envelope removal for claim detail and provenance. Raw FHIR responses are never unwrapped. */
  unwrap?: IceUnwrap<TClaimRes, TProvRes>;
  /** Absolute or relative root for direct DICOM-web fetches, e.g. `/api`. Default `''`. */
  baseUrl?: string;
  getAuthHeaders?: () => Record<string, string>;
  withCredentials?: boolean;
};

/** Client for the claims-console backend endpoints. */
export function createIceClient<
  TClaimRes = CommonResponse<ClaimDetail>,
  TProvRes = CommonResponse<ResourceProvenanceResult>,
>({
  request,
  unwrap,
  baseUrl = '',
  getAuthHeaders,
  withCredentials = true,
}: CreateIceClientOptions<TClaimRes, TProvRes>): IceClient {
  const get = <T>(url: string, extra: Record<string, unknown> = {}) =>
    request<T>({ method: 'GET', url, ...extra }).then((res) => res.data);
  const unwrapClaim = (res: TClaimRes) => (unwrap?.claimDetail ?? defaultUnwrap)(res) ?? null;
  const unwrapProv = (res: TProvRes) => (unwrap?.provenance ?? defaultUnwrap)(res) ?? null;

  return {
    getEncounterEverything: (id, signal) => get(endpoints.encounterEverything(id), { signal }),
    getClaimDetailBySep: (sep, signal) =>
      get<TClaimRes>(endpoints.claimDetail(sep), { signal }).then(unwrapClaim),
    getPatientById: (id) => get(endpoints.patient(id)),
    searchEncountersBySubject: (patientId) => {
      const subject = patientId.startsWith('Patient/') ? patientId : `Patient/${patientId}`;
      return get(endpoints.encounters, { params: { subject } });
    },
    searchCoverageEligibilityResponseBySep: (sep) =>
      get(endpoints.coverageEligibilityResponse, { params: { identifier: sep } }),
    getFhirResourceHistory: (type, id, signal, searchParams) => {
      const params =
        searchParams instanceof URLSearchParams
          ? Object.fromEntries(searchParams.entries())
          : searchParams;
      return get<FhirHistoryBundle>(endpoints.history(type, id), { signal, params });
    },
    fetchFhirHistoryPage: (nextUrl, signal) => {
      const rewritten = rewriteFhirHistoryNextUrl(nextUrl);
      if (!rewritten) {
        return Promise.reject(new Error(`Unable to rewrite FHIR history next URL: ${nextUrl}`));
      }
      return get<FhirHistoryBundle>(rewritten, { signal });
    },
    getFhirResourceVersion: (type, id, vid, signal) =>
      get(endpoints.version(type, id, vid), { signal }),
    searchProvenanceByVersionTarget: (type, id, vid, signal) =>
      get(endpoints.provenanceSearch, {
        signal,
        params: { target: `${type}/${id}/_history/${vid}` },
      }),
    getResourceProvenance: (type, id, signal, subject) =>
      get<TProvRes>(endpoints.provenance(type, id), {
        signal,
        params: subject ? { subject } : undefined,
      }).then(unwrapProv),
    ensureResourceProvenance: (type, id, signal, subject, parentProvenanceId) => {
      const params: Record<string, string> = {};
      if (subject) params.subject = subject;
      if (parentProvenanceId) params.parentProvenanceId = parentProvenanceId;
      return request<TProvRes>({
        method: 'POST',
        url: endpoints.provenance(type, id),
        data: {},
        signal,
        params: Object.keys(params).length ? params : undefined,
      }).then((res) => unwrapProv(res.data));
    },
    getImagingStudiesByIdentifier: (params) =>
      get<FhirBundle>(endpoints.imagingStudy, { params }).then((payload): FhirResource[] =>
        Array.isArray(payload?.entry) ? payload.entry.map((e) => e.resource || e) : []
      ),
    getImagingStudyRendered: (params) =>
      get<Blob>(endpoints.imagingStudyRendered, { params, responseType: 'blob' }),
    getImagingStudyDicom: (params, signal) =>
      get<Blob>(endpoints.imagingStudyDicom, { params, responseType: 'blob', signal }),
    baseUrl,
    dicomWebRoot: `${baseUrl}${endpoints.dicomWeb}`,
    getAuthHeaders,
    withCredentials,
  };
}
