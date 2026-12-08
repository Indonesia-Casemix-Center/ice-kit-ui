# 06 — EMR detail (cards, document components, resource renderers)

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M06.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 copy / P2–P3 decouple. **Depends on:** 01–05, 09. **Blocks:** 12.

## Scope
`emr-detail/emr-detail.tsx` (257) and:
- `cards/` (7): patient-info, encounter-info, chief-complaint, clinical-summary, admission-diagnosis, discharge-diagnosis, index.
- `components/` (~40): composition-card/header/sections/doc-type-row, resume-card (1098), encounter-card (606), soap-card/section, spri-card, surgical-note, procedure-note, anesthesia, delivery-note, death-certificate, other-documents, key-information-grid, icu-cardex-chart, sep-card, questionnaire-response-dialog, resource-full-data-modal, resource-renderer, historical-resource-card-view, evidence-drawer, document-tte-section, tte-status-label.
- `components/renderers/` (16): allergy, clinical-impression, condition, diagnostic-report, document-reference, family-history, imaging-study, medication, observation, other, procedure, service-request, spri, base, resource-actions-menu, view-json-button.
- `hooks/`: `use-diagnosis-extraction`, `use-evidence-drawer` (history/provenance/tte hooks go to 09/10).
- `utils/json-diff.ts` (124).

## Per-file-group decoupling
| Group | Issue | Action |
|---|---|---|
| All | `Label`(25), `Iconify`(24), `DateTimeLabel`(20), `CopyableChip`(11) | swap to `Tag`/`Icon`/`DateTime`/`CopyableChip` (02) |
| `emr-detail.tsx` | `ViewJsonProvider` from `src/providers` | use lib copy |
| `sep-card.tsx` | `searchCoverageEligibilityResponseBySep` from `api/fhir-patient` | client method |
| `evidence-drawer.tsx` | `useSettingsContext`, layout CSS vars | `offsetLeft` prop; tokens |
| `icu-cardex-chart.tsx` | `src/components/chart` | `Chart` (02), optional peer apexcharts |
| `death-certificate-card.tsx` | `customShadows` | token |
| `resource-actions-menu.tsx` | `CustomPopover` | `Popover`; used also by `claim-viewer` (11) |
| `signature-verification-dialog.tsx` | `ResetProvenanceButton` | **remove** (signing/reset stays in host) → optional `renderActions` slot |
| `tte-signing-qr-dialog/panel`, `use-tte-signing-qr` | QR signing | **delete from lib** (10) |
| Text | Indonesian clinical labels ("Resume Medis IGD", "Rawat Jalan"…) | route through `labels` (12 tracks coverage) |
| Locale | `toLocaleString('id-ID', IDR)` | provider locale/currency |

## Tasks
1. Copy tree; delete QR-signing files; fix barrel `index.ts` files.
2. Mechanical import swaps (scripted `sed` + manual review), then typecheck-driven fixes.
3. Move `soap-mapper`/`fhir-helpers` untouched (04).
4. Keep renderer registry (`resource-renderer.tsx`) extensible: export `registerResourceRenderer(type, component)` so hosts can add renderers.
5. Smoke tests per card using synthetic FHIR fixtures (12).

## Acceptance
All cards render from a synthetic bundle; no theme/app imports; `rg "tte-signing-qr|ResetProvenance" src` empty.

## Risks
`resume-card.tsx` (1098) and `dicom-viewer.tsx` are heavy → don't refactor until parity tests exist; clinical text correctness must remain byte-identical.
