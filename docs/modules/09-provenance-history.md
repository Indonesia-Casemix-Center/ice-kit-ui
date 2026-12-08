# 09 — Provenance, resource history, view-JSON

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M09.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 copy / P2 decouple. **Depends on:** 01, 02, 04, 10 (read-only link).

## Scope
- Hooks: `emr-detail/hooks/use-provenance.ts` (294), `use-fhir-resource-history.ts`, `use-resource-history-panel.ts`
- Components: `resource-history-panel.tsx`, `resource-history-diff-modal.tsx`, `historical-resource-card-view.tsx`, `resource-full-data-modal.tsx`, `renderers/view-json-button.tsx`, `signature-verification-dialog.tsx`
- Utils: `provenance-helpers.ts` (716), `provenance-resolution.ts` (79), `json-diff.ts` (124)
- Providers from FE `src/providers`: `view-json-context` (30; imports a type from `use-resource-history-panel`), `fhir-simulation-mode-context` (22, optional)

## Decoupling
| Issue | Action |
|---|---|
| `api/fhir-history`, `api/provenance` | `client` methods (01); `useInfiniteQuery` stays (peer react-query) |
| `use-provenance` depends on `tte-signing-cart-provider` (circular: provider imports provenance utils) | cut: hook takes `ensureResourceTypes` from shared const and reads cart only through `TteAdapter` (optional) |
| `axios.isCancel` | `IceClientError.aborted` / `AbortSignal` |
| `ResetProvenanceButton` (`src/components/provenance`, uses `useResetProvenance`, snackbar, custom-dialog) | removed; `signature-verification-dialog` exposes `renderActions?` slot so host can inject reset |
| `view-json-context` ↔ `use-resource-history-panel` type cycle | colocate types in `provider/types.ts` |
| Simulation mode context | keep as optional `features.simulation` flag; copy tiny context |
| Toasts | no snackbar dependency → emit via `onNotify?(msg, severity)` provider callback |

## Tasks
1. Move/copy files; resolve the provider↔utils circularity first (extract shared pure utils: `tte-signable-resources`, `provenance-resolution`).
2. Rewire hooks to client; keep existing tests (`use-fhir-resource-history.test.ts`, `use-resource-history-panel.test.ts`, `provenance-helpers.test.ts`, `provenance-resolution.test.ts`, `json-diff.test.ts`).
3. Anonymise `use-fhir-resource-history.test.ts:117` (real staging host + UUID).

## Acceptance
History panel pages through mock `_history` responses; diff modal shows changes; signature dialog renders from synthetic Provenance; no cart provider import.

## Risks
Behavioural coupling between provenance and TTE cart may hide in `use-provenance` (294 lines) — read fully before cutting; add test for "no adapter" path.
