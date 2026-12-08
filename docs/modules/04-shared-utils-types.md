# 04 — Shared types, constants and utils

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M04.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1. **Depends on:** none (leaf). **Blocks:** everything.

## Copy-in from FE (leaf, no app state)
| FE source | Lib target | Lines | Notes |
|---|---|---|---|
| `src/types/fhir.ts` | `src/shared/types/fhir.ts` | 113 | type-only; used by 13 files |
| `src/types/claim.ts` | `src/shared/types/claim.ts` | 314 | **Decision D12: copy the full type as-is** (do not trim). Fields the viewer reads: sep, sex, kelas_rawat, nokartu, nama_pasien, mrn, kode_rs, dpjp, birth_date, admission_date, diaglist, diaglist_expanded. Scan comments/examples for real data in P4. |
| `src/types/provenance.ts` | `shared/types/provenance.ts` | 39 | contains runtime const `PROVENANCE_ENSURE_RESOURCE_TYPES` |
| `src/types/tte-signing-task.ts` | `shared/types/tte.ts` | 71 | reduce to what the list panel needs |
| `src/constants/terminology.ts` | `shared/constants/terminology.ts` | 23 | public Kemkes constants; ok |
| `src/utils/format-time.ts` | `shared/format-time.ts` | 326 | dayjs + duration/relativeTime; **make `dayjs` a dependency** (or replace with Intl); locale from provider |
| `src/utils/format-number.ts` | `shared/format-number.ts` | 106 | remove `src/locales` import; take locale/currency param |
| `CommonResponse` type from `src/types/common` | `shared/types/common.ts` | small | for client envelope |

## Stay inside viewer dirs (already pure, moved with their modules)
`utils/soap-mapper.ts` (2197), `fhir-helpers.ts` (1407), `provenance-helpers.ts` (716), `provenance-resolution.ts`, `composition-type-labels.ts`, `encounter-group-label.ts`, `sanitize-json.ts`, `tte-*` utils, `dicom-*`/`cornerstone-*` utils (module 08), `json-diff.ts`.

## Tasks
1. Copy files, strip imports of app modules, add explicit exports in `src/shared/index.ts`.
2. **Decision D13: `dayjs` is a runtime dependency** (with duration + relativeTime plugins) to preserve behaviour exactly.
3. Inspect `soap-mapper.ts` / `fhir-helpers.ts` for locale-specific `toLocaleDateString('id-ID')` and route through provider `locale`.
4. Remove JSDoc sample UUIDs in `fhir-helpers.ts` (lines ~149, 154, 675) → synthetic.
5. Public API: re-export the useful pure helpers (`fhir-helpers`, `soap-mapper`) as `@…/ice-kit-ui/fhir` optional subpath? (decide in P5).

## Acceptance
Imports resolve with no `src/` alias; `fhir-helpers`/`soap-mapper` tests port unchanged apart from path.

## Risks
Large files → port by moving, not rewriting; keep git-less diff checks via `diff -r` against FE originals to prove no accidental edits.
