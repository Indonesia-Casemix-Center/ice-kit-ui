# 08 — DICOM / imaging (subpath `@…/ice-kit-ui/dicom`)

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M08.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 copy / P2 decouple / P5 packaging. **Depends on:** 01, 02, 03. **Highest bundling risk.**

## Scope
- `emr-detail/components/dicom-viewer.tsx` (846), `renderers/imaging-study-renderer.tsx`
- `emr-detail/components/volume/` — `OrthogonalVolumeLayout.tsx` (555), `OrthogonalVolumeViewportManager.ts` (184), `VolumeLoaderService.ts` (212), `VolumeToolManager.ts` (228), `mpr-window-level.ts`, `types.ts`
- `hooks/use-dicom-viewer.ts` (138), `hooks/use-imaging-study-cache.ts` (213)
- `utils/cornerstone-init.ts` (243), `cornerstone-image-loader.ts` (51), `dicom-cache.ts` (208), `dicom-helpers.ts` (117)

## Packaging
- New entry `src/dicom/index.ts` → `dist/dicom.js`. Main entry loads it lazily via `React.lazy(() => import('./dicom'))` so consumers without Cornerstone still build.
- Optional peers: `@cornerstonejs/core`, `@cornerstonejs/tools`, `@cornerstonejs/dicom-image-loader`, `@cornerstonejs/streaming-image-volume-loader`, `dicomweb-client`, `qrcode.react` not needed. Mark `peerDependenciesMeta.optional`.
- README: Vite config for wasm/workers (copy from FE `vite.config.ts` — inspect `optimizeDeps`/`worker` settings).

## Decoupling
| Issue | Action |
|---|---|
| `CONFIG.serverUrl \|\| '<api-root>'` + `/imaging-study/dicom-web` hardcoded in `dicom-viewer.tsx` | `client.dicomWebRoot` |
| `xhr.withCredentials`, `fetch(..., credentials:'include')` in loaders/PDF fetch | `client.getAuthHeaders?()` + `withCredentials` config option |
| `localStorage satusehat_access_token` in `dicom-helpers.ts` | remove (headers come from client) — functions look legacy/dead: verify with grep, delete if unused |
| `dicom-cache.ts` localStorage image cache (PHI) | opt-in `cache.dicom`, namespaced keys, size cap + `clear()` |
| `window.location.reload()` in `OrthogonalVolumeLayout` | replace with `onRequestReload` callback / internal remount |
| `customShadows` (dicom-viewer.tsx:487), hex colors | tokens |
| "Phase 3" comments | remove |
| `console.log/debug` (11 across viewer) | gate behind `debug` flag or remove |

## Tasks
1. Copy; make dicom code import only from `src/shared`, `src/provider`, `src/ui`.
2. Lazy boundary + fallback UI when peers missing.
3. Port hooks to client; keep cache behaviour behind flag.
4. Manual test with a synthetic/public sample DICOM served from a local mock (no real patient images in repo!).

## Acceptance
Main bundle contains no `@cornerstonejs` code (check with `tsup` metafile); `/dicom` subpath works in demo; viewer loads sample study; MPR tools work.

## Risks
Wasm/worker config differs per bundler (Vite/Webpack/Next) — document Vite only for v0.1; PHI in browser caches; license check of bundled sample data.
