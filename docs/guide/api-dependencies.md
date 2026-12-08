# API dependencies

What the viewer needs from your backend. Two kinds of data:

- **FHIR R4**: raw FHIR JSON. Never wrapped, never unwrapped by the library.
- **FHIR-backed with your envelope**: `getResourceProvenance`, `ensureResourceProvenance`. The payload describes FHIR resources but your backend may wrap it.
- **Non-FHIR**: console data (`getClaimDetailBySep`) and binary media.

## Bring your own response envelope

The library only needs the payload. Tell `createIceClient` how to get it out of *your* response:

```ts
type MyRes<T> = { ok: boolean; result: T };
const client = createIceClient<MyRes<ClaimDetail>, MyRes<ResourceProvenanceResult>>({
  request,
  unwrap: { claimDetail: (r) => r.result, provenance: (r) => r.result },
});
```

- No `unwrap`: default is the console envelope `{ statusCode, message, data, paging }` -> `data`.
- No envelope: `unwrap: { claimDetail: (r) => r, provenance: (r) => r }`.
- Implementing `IceClient` yourself: just return the payload (`ClaimDetail | null`, `ResourceProvenanceResult | null`).
- Error text from a custom error body: `createFetchRequest({ parseError: (body) => ... })`.

## All dependencies

| `IceClient` method | Route (default client) | Kind | Called by the library? |
|---|---|---|---|
| `getEncounterEverything` | `GET /fhir/Encounter/{id}/$everything` | FHIR `Bundle` | yes (`use-encounter-data`) |
| `searchEncountersBySubject` | `GET /fhir/encounter?subject=Patient/{id}` | FHIR searchset `Bundle` | yes |
| `searchCoverageEligibilityResponseBySep` | `GET /fhir/CoverageEligibilityResponse?identifier={sep}` | FHIR searchset `Bundle` | yes (SEP card) |
| `getFhirResourceHistory`, `fetchFhirHistoryPage` | `GET /fhir/{Type}/{id}/_history` (+ `link.next`) | FHIR history `Bundle` | yes |
| `getFhirResourceVersion` | `GET /fhir/{Type}/{id}/_history/{vid}` | FHIR resource | yes |
| `searchProvenanceByVersionTarget` (optional) | `GET /fhir/Provenance?target={Type}/{id}/_history/{vid}` | FHIR searchset `Bundle` | yes, enables version-scoped signatures |
| `getResourceProvenance` | `GET /fhir/{Type}/{id}/provenance?subject=` | FHIR-backed, **your envelope** | yes, on forced refresh |
| `ensureResourceProvenance` | `POST /fhir/{Type}/{id}/provenance` | FHIR-backed, **your envelope** | no, for your signing flow |
| `getImagingStudiesByIdentifier` | `GET /imaging-study?system=&value=` | FHIR `Bundle` of `ImagingStudy` | yes |
| `getClaimDetailBySep` (optional) | `GET /claims/{sep}/detail` | **Non-FHIR**, your envelope | no; your `fetchStrategy` feeds the viewer |
| `getImagingStudyRendered` | `GET /imaging-study/rendered` | image `Blob` | yes |
| `getImagingStudyDicom` | `GET /imaging-study/dicom` | DICOM `Blob` | yes (PDF documents) |
| (direct, not via `request`) | `wadouri:{baseUrl}/imaging-study/dicom?studyUid&seriesUid&instanceUid` | DICOM, Cornerstone XHR | yes; uses `getAuthHeaders`/`withCredentials` |
| `getPatientById` (optional), `dicomWebRoot` | | | **not used** by the library today |

## Non-FHIR payloads (after unwrap)

**Claim detail** (`ClaimDetail`). Required: `satusehat_encounter: string[]` (ids passed to `$everything`). Read by the UI:
- Patient/visit: `sep`, `kode_rs`, `nama_pasien`, `nokartu`, `mrn`, `birth_date`, `sex`, `umur_tahun`, `umur_hari`, `birth_weight`, `ptd`, `admission_date`, `discharge_date`, `los`, `icu_los`, `kelas_rawat`, `kode_tarif`, `discharge_status`, `dpjp`, `adl1`, `adl2`, `satusehat_patient`.
- Coding: `diaglist`, `diaglist_expanded`, `proclist`, `proclist_expanded`, `inacbg`, `deskripsi_inacbg`, `inagrouper_response`.
- Tariffs: `tarif_inacbg`, `tarif_rs`, `total_tarif`, `sp/sr/si/sd` with `deskripsi_*`/`tarif_*`, `subacute`, `chronic`.
- `c2`: `upgrade_class_ind/class/los`, `cara_masuk`, `ventilator`, `billing_group.*_amt`.
Everything else on the type is ignored.

**Provenance** (`ResourceProvenanceResult`). Read: `provenance[].resource` (a raw FHIR `Provenance`) and `currentVersionId`. All other fields are optional. `null` means "no provenance".

## FHIR resources the viewer reads

General rules: every resource needs `resourceType` and `id`; references must be literal `Type/id` strings that resolve inside the same bundle; resources with `status`/`lifecycleStatus` `entered-in-error` are hidden.

| Resource | Fields and codes the UI depends on |
|---|---|
| Bundle (`$everything`) | `entry[].resource` containing the Encounter and its related resources |
| History Bundle | each `entry[].resource.meta.versionId` and `meta.lastUpdated` (entries without them are skipped); `link[relation=next].url` must match `/fhir(-r4/v1)?/{Type}/{id}/_history` |
| Encounter | `serviceProvider`, `period.start/end`, `class` / `classHistory` (IMP, EMER, AMB, OBSENC), `participant[type=ATND].individual`, `location`, `diagnosis`, `subject`, Kemkes `ServiceClass` extension |
| Composition | `type.coding[0].code` (LOINC: 97663-9, 75500-9, 34105-7, 88645-7, 11504-8, 28570-0, 84062-9, 57057-2), `status` (`final`/`amended` to be signable), `title`, `date`, `author`, `section[].code`, `section[].entry`, `section[].text.div` |
| Provenance | `target[].reference` (`Type/id[/_history/vid]`), `entity[].what`, `signature[0].data/who/when/type`, `recorded`, `agent[type=author]`, `location` |
| ServiceRequest | `status`, `identifier` (ACSN: `type.coding.code=ACSN` or system containing `/acsn/`, with `system` and `value`), `code.coding`, `category.coding`, `intent`, `authoredOn` |
| DiagnosticReport | `status`, `category[].coding[].system = http://terminology.hl7.org/CodeSystem/v2-0074`, `issued`, `effectiveDateTime` |
| DocumentReference | `type.coding` (57833-6), `category`, `description`, `status`, `content[].attachment.url/title/contentType`, `date` |
| Patient | `name`, `gender`, `birthDate`, `identifier` (MRN) |
| CoverageEligibilityResponse | `identifier` (SEP: system contains `claim-number`, or `use=official`, or `type=NIIP`), contained `Coverage` (`subscriberId`), `patient` |
| ImagingStudy | `id`, `identifier` (`urn:dicom:uid`), `series[].uid`, `series[].modality`, `series[].instance[].uid/number/sopClass`, `modality`, `started` |
| ChargeItem | `context` (`Encounter/{id}`), `quantity`, `code`, Kemkes extensions `unitPrice`, `totalPrice` |
| Invoice | `identifier`, `lineItem[]` (ChargeItem ref, `priceComponent`), `totalNet`, `totalGross`, `status` |
| Condition | `category` (`complaint`, `problem-list-item`, `encounter-diagnosis`, `finding`), `meta.tag`, `code.coding` (ICD-10), `onsetDateTime`, `verificationStatus`, `encounter` |
| Procedure | `code.coding` (ICD-9-CM / KPTL), `status`, `performed*` |
| Observation | `category` (`vital-signs`, `laboratory`, `imaging`, `exam`, `social-history`, `procedure`, `survey`), `code`, `value[x]`, `component`, `interpretation` |
| ClinicalImpression | `description`, `meta.tag`, `code` (312850006, TK000056) |
| MedicationRequest / Dispense / Administration / Statement / Medication | parent-child references by `Type/id`; dispense type system `http://sys-ids.kemkes.go.id/claim-dispense-type` |
| QuestionnaireResponse | `questionnaire`, `item[]`, `answer[]` (Q0006 SEP, Q0007 medication review) |
| Rendered only | AllergyIntolerance, FamilyMemberHistory, RiskAssessment, CarePlan, Goal, NutritionOrder, Appointment, Communication, Device*, Supply*, Specimen, Organization, Location, Practitioner |

Note: the SOAP grouping partly relies on `display` text and `meta.tag` heuristics, so fields marked there are best-effort rather than strict.
