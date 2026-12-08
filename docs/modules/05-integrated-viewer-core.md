# 05 — Integrated viewer core (container, contexts, data hooks)

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M05.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 copy / P2 decouple. **Depends on:** 01, 02, 03, 04. **Blocks:** 06–09, 11.

## Scope (FE paths under `integrated-viewer/`)
- `integrated-viewer.tsx` (1418 lines) — public `IntegratedViewer`
- `contexts/integrated-viewer-context.tsx` (71) — `EncounterEverythingContext` (dicomViewer, imagingStudyCache, signatureVerification, evidenceDrawer, resourceHistoryPanel)
- `hooks/use-encounter-data.ts` (305), `use-imaging-study-cache.ts` (213), `use-dicom-viewer.ts` (138), `use-signature-verification.ts` (54), `use-sync-tte-signing-cart.ts` (49)
- `types.ts`, `utils/index.ts`

## Public props (keep stable)
`fetchStrategy`, `breadcrumbConfig`, `fetchKey?`, `onClaimLoaded?`, `hideClaimSection?`, `filterConfig?`, `fetchEncounterBundles?`, `onLoadError?`. Add: `className/sx`, `labels` via provider only.

## Changes
1. `use-encounter-data`: replace `getEncounterEverything`/`searchEncountersBySubject` with `useIceKit().client`; sessionStorage bundle cache → provider `cache.encounterBundles` (default off), key `ice-kit:encounters:{fetchKey}`; keep React Query usage.
2. `integrated-viewer.tsx`: swap `CustomBreadcrumbs` → `Breadcrumbs` (02); remove `theme.vars/customShadows/lighterChannel` (line ~514, ~1301) → tokens; `toLocaleDateString('id-ID')` (line ~746) → provider locale; replace `useTteSigningCart` with adapter (10); keep React `<Activity>` (document React ≥19.2 peer).
3. Context: remove `useSettingsContext`; `ViewJsonProvider`/`FhirSimulationMode` move into lib (tiny files from `src/providers/*`, see 09/06) and are mounted by `IntegratedViewer`.
4. `use-sync-tte-signing-cart` → move to 10 (adapter sync) or delete if adapter is read-only.
5. `Download Bundle` / `Refresh` menu text → labels.
6. Export from `src/index.ts`: `IntegratedViewer`, `IceKitProvider`, types `ClaimDetail`, `EncounterEverythingBundle`, hooks `useEncounterData`.

## Tasks
Copy → rewrite imports → strip theme → wire provider → keep all existing exports used by FE modules (`modules/*/detail-viewer.tsx`, `embed-*`, `encounter-viewer`): `use-encounter-data` types/hooks must stay exported for P7.

## Acceptance
- Smoke test: render `IntegratedViewer` with a mock `IceClient` and synthetic bundle; header, claim section, EMR tab, cost tab present.
- No imports outside `src/`.
- Behaviour parity checklist vs FE (nav sticky, refresh, bundle download sanitised via `sanitize-json`).

## Risks
1418-line file: avoid refactor-by-rewrite; do mechanical import/theme replacement first, split only after tests green. `<Activity>` unavailable on React <19.2 → hard peer requirement.
