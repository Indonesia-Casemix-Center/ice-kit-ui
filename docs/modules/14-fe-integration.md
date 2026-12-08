# 14 — FE integration (claims-console-fe) — phase P7

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M14.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Starts only after v0.1.0 is published and approved. FE is untouched until then.**

## Approach
Replace `src/components/integrated-viewer/` and `src/components/claim-viewer/` (except `claim-verification-panel.tsx`) with thin wrappers over the package, keeping every existing import path used by the app working during migration.

## Steps
1. `yarn add github:Indonesia-Casemix-Center/ice-kit-ui#vX.Y.Z` (pin the tag; D10 — npm not required).
2. Create `src/lib/ice-kit-provider.tsx`: `IceKitProvider` with
   - `client = createIceClient({ request: axiosInstance.request, baseUrl })`
   - `labels` (none needed; defaults are Indonesian)
   - `cache` mapped to current behaviour (encounter bundles on if desired)
   - `tte` adapter backed by `useTteSigningCart()` (items, jump = existing scroll/anchor)
   - `locale/currency` from `src/locales`
   - `dicomWebRoot` from `CONFIG.serverUrl`
3. Wrap app routes that render viewers (`modules/claims-tte|claims-rsv|claims-v2|patient|encounter-viewer|embed`) in the provider.
4. Re-export from old paths (`integrated-viewer/index.ts`) to keep imports; then migrate importers (~25 places) and delete old dirs.
5. Keep in FE: `tte-signing-cart-provider`, QR dialogs, `ResetProvenanceButton` (inject through `renderActions`), `claim-verification-panel`.
6. Update logout cache clear (`src/auth/context/jwt/action.ts:111`) → `clearIceKitCache()`.
7. Providers still importing `integrated-viewer/utils/*` (`tte-signing-cart-provider` imports 5 utils; `layouts/components/tte-signing-cart/*`; `claims-*/claim-list`) → import from the package's exported pure utils (`/fhir` or main entry); export those in 04/10.
8. Run FE `yarn lint && yarn tsc --noEmit && yarn test`; manual regression on claims-tte, claims-v2 detail, encounter viewer, embed views, DICOM.

## Risks
- Theme: FE uses Minimals theme; check lib primitives look right under it (use `createIceTheme` merge or leave as is).
- Duplicate React Query/MUI instances → peer deps must dedupe.
- Behaviour regressions in TTE jump flow.

## Acceptance
FE lines of code under old dirs ≈ 0 (wrappers only); all FE tests pass; no visual regressions in the checklist.
