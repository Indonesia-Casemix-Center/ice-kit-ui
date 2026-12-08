# ice-kit-ui — Execution Plan

Status legend: [ ] todo · [~] in progress · [x] done. **Every phase ends at an approval gate: do not start the next phase until the user approves.**

Source: `claims-console-fe/src/components/integrated-viewer/` (~112 files, ~26.6k lines) and `.../claim-viewer/` (minus `claim-verification-panel.tsx`). Decisions: props/adapters + optional bundled client; TTE = list + jump only; tokenized design on MUI now, shadcn+Tailwind later; PHI caches opt-in.

Multi-session docs: [HANDOFF.md](./HANDOFF.md) (read first) · [PROGRESS.md](./PROGRESS.md) (task ledger + session log) · [AUDIT.md](./AUDIT.md) (FE source facts) · [modules/README.md](./modules/README.md) (per-module plans).

---
## P0 — Scaffold  [x]
package.json, tsconfig, tsup, vitest, eslint/prettier/LICENSE (copied from FE), .gitignore, README stub, CLAUDE.md, AGENTS.md, this plan.
**Gate:** user reviews scaffold + plan.

## P1 — Bring in sources and foundation layers  [ ]
1. `git init` (fresh history, branch `main`, then `development`). Commit scaffold.
2. Copy `integrated-viewer/` → `src/integrated-viewer/`, `claim-viewer/` → `src/claim-viewer/` (exclude verification panel).
3. Copy leaf deps into lib: `src/types/{fhir,claim,provenance,tte-signing-task}`, `constants/terminology`, `utils/format-time`, `utils/format-number` → `src/shared/`.
4. Create `src/ui/` primitives: `Tag` (replaces Label), `Icon` (`@iconify/react`; map of the ~39 used icons), `ScrollArea`, `Breadcrumbs` (`renderLink` prop), `CopyableChip`, `Popover`, `DateTime`.
5. Create `src/provider/`: `IceKitProvider`, `IceClient` interface, `TteAdapter`, `labels`, `cache` options. `src/client/createIceClient`.
6. Create `src/tokens/`: `tokens.css` (`--ice-*`), `createIceTheme()`.
**Done when:** files exist, structure matches layout in CLAUDE.md; typecheck may still fail (imports not yet rewritten).
**Gate.**

## P2 — Decouple app imports  [ ]
Replace each blocker; grep `from 'src/` and relative `../` escapes until none remain.
1. Data: 5 `src/api/*` + `lib/axios` + `CONFIG.serverUrl` → `useIceClient()`; hooks `use-encounter-data`, `use-fhir-resource-history`, `use-imaging-study-cache`, `use-dicom-viewer`, `use-provenance` take client. DICOM WADO root from client config.
2. TTE: remove signing/QR/websocket/reset-provenance; `TteAdapter {items,onJumpToResource}`; keep list panel, `tte-resource-anchor`, `tte-signable-resources`; `useTteSigningCart` non-throwing.
3. Providers: move `ViewJsonProvider`, `FhirSimulationMode`; `evidence-drawer` loses `useSettingsContext` (use `offsetLeft`).
4. Breadcrumbs: swap `CustomBreadcrumbs` for lib `Breadcrumbs`.
5. Storage: encounter-bundle sessionStorage, DICOM localStorage cache, token key → opt-in `cache`, keys `ice-kit:*`; remove `satusehat_access_token` read.
6. claim-viewer: drop verification TODO block; use lib `Tag`/`DateTime`/shared formatters.
7. Labels: route hardcoded strings through `labels` (defaults unchanged) — can be done incrementally; track remaining in a checklist.
**Done when:** `grep -rn "from 'src/" src` empty and no `react-router`/`axios`/`minimal-shared` imports; `yarn typecheck` passes.
**Gate.**

## P3 — Theme: Minimals → tokens  [ ]
1. Replace `varAlpha` → `alpha()`/token; `theme.vars.palette.*Channel` → `theme.palette`/`var(--ice-*)`; `customShadows` → `--ice-shadow-*`; `lighterChannel` → token.
2. Replace `Label variant="soft"`/`DateTimeLabel` with `Tag`.
3. Chart (`icu-cardex-chart`) → lazy optional-peer ApexCharts wrapper.
4. Verify in default MUI theme and with `createIceTheme()`; tokens named to map to shadcn vars.
**Done when:** `grep -rnE "varAlpha|mainChannel|lighterChannel|customShadows|variant=\"soft\"" src` empty.
**Gate.**

## P4 — Tests and anonymised fixtures  [ ]
1. Port the 17 tests; mock `IceClient` instead of `src/api/*`.
2. Anonymise: staging hosts in `tte-signing-payload.test.ts`, `use-fhir-resource-history.test.ts`; doctor/hospital/prescription ids in `soap-mapper-eresep.test.ts`; SEP/BPJS/UUIDs in `coverage-eligibility.test.ts`; sample UUIDs in `fhir-helpers.ts` JSDoc; "Phase 3" comments.
3. Add smoke test: render `IntegratedViewer` with mock client.
4. Secret/PHI scan (`gitleaks`-style grep for kemkes hosts, 13-digit numbers, UUIDs, real names).
**Done when:** `yarn test` green; scan clean.
**Gate.**

## P5 — Packaging, docs, CI  [ ]
1. tsup builds `index` + `dicom` subpath (Cornerstone via optional peers/dynamic import), copies `tokens.css`.
2. `examples/demo` (Vite) with mock client + synthetic bundle.
3. README (install, peers, provider setup, client contract/endpoints, theming/tokens, caching + PHI notice, DICOM Vite config, shadcn roadmap), CHANGELOG.
4. `.github/workflows/ci.yml` (checkout@v4, setup-node@v4 node 20, install --frozen-lockfile, lint, typecheck, test, build) and `release.yml` (npm publish on tag, `NPM_TOKEN`).
5. `npm pack` into scratch Vite app + JS-only app.
**Done when:** lint/typecheck/test/build pass; pack install works.
**Gate.**

## P6 — Publish (outward-facing)  [ ]
Requires explicit user approval: create public repo `Indonesia-Casemix-Center/ice-kit-ui`, push, set `NPM_TOKEN`, tag `v0.1.0`. Confirm npm scope ownership first.

## P7 — FE integration (separate change in claims-console-fe)  [ ]
FE depends on package; `integrated-viewer/` and `claim-viewer/` become thin wrappers around `IceKitProvider` using existing axios, auth, TTE provider; `claim-verification-panel.tsx` stays. Update logout cache-clear key prefix.

## P8 — v1.0 shadcn migration  [ ]
Tailwind + Radix/shadcn primitives replace MUI component by component, driven by the same `--ice-*` tokens.

---
## Open risks
Cornerstone bundling (wasm/workers); React 19.2 `<Activity>` requirement; label extraction effort (largest manual task); npm scope ownership.
