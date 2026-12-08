// Your backend has different routes? Implement IceClient yourself instead of using createIceClient.
// Required methods return FHIR JSON; optional ones hide the matching feature when absent.
import type {
  IceClient,
  FhirBundle,
  ClaimDetail,
  CommonResponse,
} from '@indonesia-casemix-center/ice-kit-ui';

const API = 'https://fhir.example.org/r4';

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API}${path}`, { signal, headers: { Accept: 'application/fhir+json' } });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json() as Promise<T>;
}

const emptyBundle: FhirBundle = { resourceType: 'Bundle', entry: [] };

// "No signatures": a valid empty provenance result, so the signature UI stays empty.
const noProvenance = (resourceType: string, resourceId: string) =>
  Promise.resolve({
    statusCode: 200,
    message: 'ok',
    paging: { totalPages: 1, totalElement: 0, page: 1, size: 0, hasNext: false, hasPrevious: false },
    data: {
      exists: false,
      resourceType,
      resourceId,
      targetReference: `${resourceType}/${resourceId}`,
      count: 0,
      provenance: [],
    },
  });

export const client = {
  baseUrl: API,
  getEncounterEverything: (id, signal) => getJson(`/Encounter/${id}/$everything`, signal),
  searchEncountersBySubject: (patientId) => getJson(`/Encounter?subject=Patient/${patientId}`),
  searchCoverageEligibilityResponseBySep: () => Promise.resolve(emptyBundle),
  getFhirResourceHistory: (type, id, signal) => getJson(`/${type}/${id}/_history`, signal),
  fetchFhirHistoryPage: (nextUrl, signal) => getJson(nextUrl, signal),
  getFhirResourceVersion: (type, id, vid, signal) => getJson(`/${type}/${id}/_history/${vid}`, signal),
  getResourceProvenance: noProvenance,
  ensureResourceProvenance: noProvenance,
  // No imaging service.
  getImagingStudiesByIdentifier: () => Promise.resolve([]),
  getImagingStudyRendered: () => Promise.reject(new Error('imaging not supported')),
  getImagingStudyDicom: () => Promise.reject(new Error('imaging not supported')),
  // Optional: only needed for claim mode.
  getClaimDetailBySep: async (sep): Promise<CommonResponse<ClaimDetail>> =>
    getJson(`/claims/${sep}/detail`),
} satisfies IceClient;
