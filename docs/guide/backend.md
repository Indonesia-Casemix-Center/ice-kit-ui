# Connecting a backend

Three levels, from least to most work.

## A. You run the claims-console backend

Use `createIceClient` ([basic-viewer.tsx](../../examples/snippets/basic-viewer.tsx)). It needs a `request` function: `createFetchRequest(...)` or your axios instance's `request` method.

```ts
const client = createIceClient({ request: (cfg) => axiosInstance.request(cfg), baseUrl: '/api' });
```

`request` must accept `{ method, url, params, data, responseType, signal }` and resolve to `{ data }`. Errors should throw; `createFetchRequest` throws `IceClientError` with `status`, `code` and `aborted`.

### Auth

| Need | How |
|---|---|
| Bearer token | `createFetchRequest({ headers: () => ({ Authorization: ... }) })`, or an axios interceptor |
| Cookies | `createFetchRequest({ credentials: 'include' })` (default) |
| Cornerstone DICOM image requests | They bypass `request` (the PDF path uses `getImagingStudyDicom`, so it goes through `request`). Pass `getAuthHeaders` and `withCredentials` to `createIceClient`, and call `configureCornerstoneAuth` from `/dicom` for Cornerstone image requests |

### Routes (relative to the `request` base URL)

Full dependency list, FHIR field requirements and the envelope `unwrap` option: [`api-dependencies.md`](./api-dependencies.md).

Machine-readable version: [`openapi.yaml`](./openapi.yaml) (OpenAPI 3.0). Use it to generate a mock server, a contract test, or your own backend stubs.

| Method | Route | Query | Used for |
|---|---|---|---|
| GET | `/fhir/Encounter/{id}/$everything` | | Encounter bundle (FHIR `Bundle`) |
| GET | `/claims/{sep}/detail` | | Claim detail (non-FHIR), in your envelope; see [api-dependencies](./api-dependencies.md) |
| GET | `/fhir/patient/{id}` | | Patient |
| GET | `/fhir/encounter` | `subject=Patient/{id}` | Other encounters of a patient |
| GET | `/fhir/CoverageEligibilityResponse` | `identifier={sep}` | Eligibility |
| GET | `/fhir/{Type}/{id}/_history` | FHIR history params | Version list |
| GET | `/fhir/{Type}/{id}/_history/{vid}` | | One version |
| GET | `/fhir/{Type}/{id}/provenance` | `subject` | Signature status of a FHIR resource, in your envelope |
| POST | `/fhir/{Type}/{id}/provenance` | `subject`, `parentProvenanceId` | Create provenance (body `{}`) |
| GET | `/imaging-study` | `system`, `value` | ImagingStudy bundle |
| GET | `/imaging-study/rendered` | `studyUid`, `seriesUid`, `instanceUid` | JPEG blob |
| GET | `/imaging-study/dicom` | same | DICOM blob |
| GET | `/imaging-study/dicom-web/...` | | WADO-RS for the Cornerstone viewer |

## B. A different FHIR server

Implement `IceClient` yourself. [`custom-client.ts`](../../examples/snippets/custom-client.ts) is a complete, type-checked starting point.

Rules of thumb:

- **Required** methods: `getEncounterEverything`, `searchEncountersBySubject`, `searchCoverageEligibilityResponseBySep`, `getFhirResourceHistory`, `fetchFhirHistoryPage`, `getFhirResourceVersion`, `getResourceProvenance`, `ensureResourceProvenance`, `getImagingStudiesByIdentifier`, `getImagingStudyRendered`, `getImagingStudyDicom`.
- **Optional**: `getClaimDetailBySep` (claim mode only), `getPatientById`.
- No such feature in your server? Return an empty `Bundle`, `[]` or an empty provenance result instead of throwing.
- `getEncounterEverything` should return a `Bundle` whose `entry[].resource` includes the Encounter and its related resources (Condition, Observation, Procedure, MedicationRequest, ServiceRequest, Composition, ...).
- Pass an `AbortSignal` through to `fetch`; the viewer aborts requests when it unmounts.

## C. One call for all encounters

If your server can return every encounter bundle in a single request, pass `fetchEncounterBundles` to `IntegratedViewer`:

```ts
fetchEncounterBundles={async (ids) => ({ bundles: await loadAll(ids), failedIds: [] /* ids that could not be loaded */ })}
```

## Testing without a server

`examples/demo/src/mock-client.ts` builds an in-memory `IceClient` from synthetic fixtures. Use the same idea in your own component tests.
