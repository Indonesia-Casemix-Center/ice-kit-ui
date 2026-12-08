# 10 — TTE signing: list + jump only (adapter)

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M10.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P2. **Depends on:** 01, 02, 04. **Decision:** library shows the signing cart as a list and lets the user jump to the related resource; all signing logic stays in the host app.

## Keep in lib
- `utils/tte-resource-anchor.ts` (28), `tte-signable-resources.ts` (181), `tte-signing-payload.ts` (22, only if needed by list display), `tte-task-output.ts` (107, display of task status only)
- `components/tte-status-label.tsx`, `document-tte-section.tsx` (status display) 
- New `src/tte/tte-cart-panel.tsx`: lists items (resource type, title, status, anchor); click → `adapter.onJumpToResource(item)` and scrolls to anchor using `tte-resource-anchor`.

## Remove from lib (stays in FE)
`providers/tte-signing-cart-provider.tsx` (1384; auth, websocket, toast, sessionStorage `TTE_SIGNING_CART`), `use-tte-task-websocket`, `api/tte-task`, `tte-signing-qr-dialog.tsx`, `tte-signing-qr-panel.tsx`, `use-tte-signing-qr.ts`, `use-sync-tte-signing-cart.ts` (49) → replaced by adapter, `layouts/components/tte-signing-cart/*`.

## Adapter contract
```ts
type TteAdapter = {
  items: TteCartItem[];                 // host-supplied (from its own cart)
  isEnabled?: boolean;                  // replaces CONFIG.isTteSigningEnabled
  onJumpToResource?: (item: TteCartItem) => void;  // default: scroll to anchor
  onToggleResource?: (resource, selected: boolean) => void; // optional "add to cart" button visibility
  renderItemActions?: (item) => ReactNode;
};
```
No adapter ⇒ `useTte()` returns a no-op value (never throws, unlike FE `useTteSigningCart`); list panel and "add to cart" affordances are hidden.

## Tasks
1. Define `TteCartItem` minimal type (derive from `types/tte-signing-task` + signable-resources output).
2. Build `TteCartPanel` + `useTte()`; replace `useTteSigningCart` in `integrated-viewer.tsx`, `use-provenance.ts`, claim list usage (`claims-tte/claim-list` stays FE).
3. Tests: no adapter, adapter with items, jump callback invoked, anchor scroll.
4. `tte-signing-payload.test.ts` mocks `src/global-config` and uses staging `<staging TTE link host>` → delete or rewrite with `https://example.com`.

## Acceptance
`rg "tte-signing-cart-provider|websocket|QR" src` empty; panel hidden with no adapter.

## Risks
Scope creep: resist porting "add to cart" logic. **Decision D11: keep** the per-resource "add to cart" buttons; they render only when the adapter provides `onToggleResource` (purely presentational, host owns the state/logic).
