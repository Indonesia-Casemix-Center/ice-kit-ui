# 01 — Foundation: provider, client, labels, cache

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M01.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 (create) / P2 (wire). **Depends on:** 04. **Blocks:** 05–11.

## Goal
Single injection point for everything the FE app currently supplies implicitly (axios, `CONFIG`, auth cookies, settings, storage). No component may import app modules; they read from `IceKitProvider` context.

## Target files
```
src/provider/ice-kit-provider.tsx   IceKitProvider + useIceKit()
src/provider/types.ts               IceClient, TteAdapter, IceLabels, IceCacheOptions, IceKitConfig
src/provider/labels.ts              default Indonesian labels (all UI strings)
src/provider/cache.ts               opt-in storage helpers (ice-kit: namespace)
src/client/create-ice-client.ts     createIceClient({ request, baseUrl })
src/client/endpoints.ts             path builders
src/client/normalize.ts             response envelope + legacy normalisation
```

## IceClient interface (derived from current `src/api/*`)
| Method | Replaces | BE endpoint |
|---|---|---|
| `getEncounterEverything(id, opts?)` | `api/claims-v2` | `GET /fhir/Encounter/{id}/$everything` |
| `getClaimDetail(sep)` (optional, host-side `fetchStrategy` uses it) | `api/claims-v2` | `GET /<claims-route>/{sep}/detail` |
| `searchEncountersBySubject(patientId)` | `api/fhir-patient` | `GET /fhir/encounter?subject=` |
| `searchCoverageEligibilityResponseBySep(sep)` | `api/fhir-patient` | `GET /fhir/CoverageEligibilityResponse?identifier=` |
| `getResourceHistory(type,id,next?)`, `getResourceVersion(type,id,vid)` | `api/fhir-history` | `/fhir/{Type}/{id}/_history[/{vid}]` |
| `getProvenance(type,id)`, `ensureProvenance(...)` | `api/provenance` | `/fhir/{Type}/{id}/provenance` (+ ensure) |
| `getImagingStudy*`, `getRenderedImage`, `getDicomBlob` | `api/imaging-study` | `/imaging-study`, `/rendered`, `/dicom` |
| `dicomWebRoot: string` + `getAuthHeaders?()` | `CONFIG.serverUrl` + hardcoded path in `dicom-viewer.tsx` | `/imaging-study/dicom-web` |

`createIceClient({ request, baseUrl })`: `request` is a minimal `(cfg:{method,url,params,data,responseType,signal}) => Promise<{data}>`; satisfied by an axios instance or a ~20-line fetch adapter shipped as `createFetchRequest()`. Unwraps `{statusCode,message,data,paging}` envelope. Errors surface as `IceClientError {status, code, message}` (so UI no longer inspects axios shapes; replaces `axios.isCancel` use in `use-provenance`).

## Other provider config
- `labels?: Partial<IceLabels>` (see 12 for coverage tracking).
- `locale?: string` (default `id-ID`) and `currency?: string` (default `IDR`) for `fDate/fNumber` and `toLocaleString('id-ID')` call sites (`integrated-viewer.tsx:~746`, `fhir-helpers.ts:16-22`, `encounter-group-label.ts:73`).
- `cache?: { encounterBundles?: boolean; dicom?: boolean; storage?: Storage }` default all off.
- `tte?: TteAdapter` (see 10), `features?: { dicom?, history?, provenance? }`.
- `ssmAppLink?` and other former `CONFIG.*` values become explicit config; none read `import.meta.env`.
- `renderLink?`/`onNavigate?` for links (see 02).

## Tasks
1. Define types + context + `useIceKit()` (throws friendly error outside provider except where noted).
2. Write `createIceClient` + fetch adapter; unit-test URL building, envelope unwrap, error mapping.
3. Port endpoint path logic from the 5 FE api modules (including `fhir-history` next-page URL rewrite).
4. Implement cache helpers; keys `ice-kit:encounters:{fetchKey}`, `ice-kit:dicom:*`; document PHI risk; expose `clearIceKitCache()` (FE logout currently clears `<app-prefix>:integrated-viewer-encounters`).
5. Extract labels map incrementally (feeds module 12 checklist).

## Acceptance
- Typecheck passes with no `src/api`, `src/lib/axios`, `src/global-config` imports.
- Client tests pass against a mock `request`.
- Provider works with no optional props (viewer renders with only `client`).

## Risks
- Interface drift vs BE: add a contract-test checklist against `claims-console-be` routes (`router/router.go`).
- Hidden `CONFIG` usages (7 sites) — grep `global-config` to confirm each is mapped.
