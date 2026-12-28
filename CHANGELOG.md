# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [SemVer](https://semver.org/).

## [Unreleased]

### Changed
- Docs and package metadata lead with FHIR R4 encounters; claim mode is described as optional.
- **Breaking:** the viewer loads only the claim's own encounters. `IceClient.searchEncountersBySubject` and the `GET /fhir/encounter` route are removed.
- "Obat Saat Kunjungan", "Obat Pulang" and SOAP "Medication (Prescription)" show a medication table instead of a list.
- **Breaking (types):** `getClaimDetailBySep`, `getResourceProvenance` and `ensureResourceProvenance` now return the unwrapped payload (`ClaimDetail | null`, `ResourceProvenanceResult | null`) instead of `CommonResponse<T>`.

### Added
- Medication table: one row per prescription with request, dispense and administration status, expandable detail, and a `MedicationStatement` badge. New `emr.renderers.medication.*` labels.
- `createIceClient<TClaimRes, TProvRes>({ unwrap })`: bring your own response envelope. Default still unwraps the console envelope.
- `createFetchRequest({ parseError })` for custom error bodies.
- `docs/guide/api-dependencies.md`: every API dependency, the FHIR resources/fields read, and the claim fields needed.

## [0.1.2] - 2026-12-08

### Added
- Logo (`docs/assets/logo.svg`) and a centered README header.

## [0.1.1] - 2026-12-08

### Changed
- Rewrote the README: features, install and peer dependencies, provider configuration table, backend contract, contributing and security sections.

## [0.1.0] - 2026-12-08

### Added
- Sync with claims-console-fe viewer changes since 2026-11-04: cost-detail rework (billing status, uninvoiced items, sortable charge-item table, invoice totals), version-scoped TTE/provenance (`reviewMode`, history signed flags, `IceClient.searchProvenanceByVersionTarget`), `RiskAssessment` renderer, surgical safety checklist, entered-in-error filtering, patient-education categorization, skeleton loading.
- `IceKitProvider` options `tteMandatoryFacilityCodes` (TTE counts as mandatory in claim confidence) and `onConfidenceComputed` (host can cache the score).
- `IceKitProvider`, `IceClient` / `createIceClient`, `createFetchRequest`, labels, locale and opt-in caching.
- `IntegratedViewer` and `ClaimViewer` (EMR detail, cost detail, DICOM, provenance and history).
- Design tokens (`--ice-*`) and `createIceTheme`.
- `TteAdapter` for listing and jumping to resources in a host's signing cart.
- `registerResourceRenderer` for custom FHIR renderers.
- Optional `/dicom` entry (Cornerstone loaded lazily).
