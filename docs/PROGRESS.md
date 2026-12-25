# PROGRESS — single source of truth for status

Legend: `[ ]` todo · `[~]` in progress (see session log) · `[x]` done · `[!]` blocked (see Blockers). Task id = `M<module>.<n>`; module docs in `docs/modules/`. Each task is sized for ≤ ~1 session; **gate = stop and get user approval before the next phase**.

**Current phase:** P5 complete, awaiting review at Gate P5 (P4 473c36d, P5 9b1f166, audit fixes committed after) (P3 closed; 25 test files / 195 tests pass; lint, typecheck, scan, build pass; uncommitted) (21 test files / 184 tests pass; typecheck, lint and build pass; nothing pushed).
**Approval status:** P0–P5 approved. P6+ NOT approved.

---
## P0 — Scaffold & planning  — DONE (awaiting review)
- [x] M00.0 Scaffold configs (package.json, tsconfig, tsup, vitest, eslint/prettier/LICENSE, .gitignore, README)
- [x] CLAUDE.md, AGENTS.md, PLAN.md, HANDOFF.md, AUDIT.md, PROGRESS.md, modules/01–14

## P1 — Sources + foundation layers
Exit: tree matches layout; every FE source copied; foundation files exist; typecheck may fail (imports not rewritten).
- [x] M00.1 `git init -b main` + initial commit made (2026-11-04). `development` branch not created yet. **History contains unscrubbed FE test fixtures (staging hosts, real-looking ids) — local only; rewrite/squash to a fresh history before any push (P6, D7).**
- [x] M00.2 Configure `~/*` → `./src/*` (D14) in tsconfig `paths`, vitest `resolve.alias`, tsup (esbuild alias / tsconfig paths); prove with a tiny import + `yarn build` that `.d.ts` has no `~/` left
- [x] M00.3 `yarn install` (devDeps + peer devDeps: react, react-dom, @mui/material, @emotion/*, @tanstack/react-query, testing-library, jest-dom, user-event); commit lockfile
- [x] M04.1 Copy `types/{fhir,claim,provenance,tte-signing-task,common}`, `constants/terminology`, `format-time`, `format-number` into `src/shared/`
- [x] M04.2 Add `dayjs` dependency (D13); copy full `ClaimDetail` (D12) and note any comment/example data to scrub in P4
- [x] M03.1 Create `src/tokens/{tokens.css,tokens.ts,create-ice-theme.ts}`
- [x] M02.1 Generate used-icon list + `icons.ts` + `scripts/gen-icons.mjs`
- [x] M02.2 Implement `Tag`, `Icon`, `DateTime`, `CopyableChip`, `Popover`, `Breadcrumbs`, `ScrollArea`, `Chart` (stub OK)
- [x] M01.1 `src/provider/{types,ice-kit-provider,labels,cache}` skeletons
- [x] M01.2 `src/client/{create-ice-client,endpoints,normalize}` + fetch adapter + unit tests
- [x] M05.1 Copy `integrated-viewer/` verbatim → `src/integrated-viewer/` (FE untouched); verify with `diff -r`
- [x] M11.1 Copy `claim-viewer/` (minus `claim-verification-panel.tsx`) → `src/claim-viewer/`
- [x] M08.1 Create `src/dicom/index.ts` entry (re-exports moved dicom files later)
- [x] M00.4 Create `src/index.ts` barrel (empty exports ok)

**Gate P1** → user approval.

## P2 — Decouple app imports (module order: 04 → 01 → 07 pilot → 09 → 10 → 06 → 05 → 11 → 08)
Exit: `grep -rnE "from '(src|\.\./\.\./\.\./)" src` empty; no axios/react-router/global-config/auth imports; `yarn typecheck` passes.
- [x] M07.1 Cost-detail: rewrite imports (primitives, provider, format) + labels (pilot; validates the approach)
- [x] M07.2 Port 2 cost-detail tests + render test
- [x] M09.1 Extract pure shared utils to break provider↔utils cycle (`tte-signable-resources`, `provenance-resolution`)
- [x] M09.2 Rewire `use-fhir-resource-history`, `use-resource-history-panel`, history panel/diff modal to client
- [x] M09.3 Rewire `use-provenance` (client, no cart provider, no axios.isCancel); signature dialog `renderActions` slot; remove ResetProvenanceButton
- [x] M09.4 Copy `view-json-context` + `fhir-simulation-mode-context` into lib (colocate types)
- [x] M10.1 `TteAdapter` types + `useTte()` (non-throwing) + `TteCartPanel` + jump/scroll
- [x] M10.2 Delete QR signing files and `use-sync-tte-signing-cart`; fix imports
- [x] M06.1 EMR cards/components/renderers: primitives swap (Label/Iconify/DateTimeLabel/CopyableChip)
- [x] M06.2 `sep-card` → client; `evidence-drawer` → `offsetLeft`; `icu-cardex-chart` → `Chart`; `ResourceActionsMenu` → `Popover`
- [x] M06.3 Renderer registry extensibility (`registerResourceRenderer`)
- [x] M05.2 `use-encounter-data` + `use-imaging-study-cache` → client; opt-in cache
- [x] M05.3 `integrated-viewer.tsx`: breadcrumbs, locale, TTE adapter, remove `useTteSigningCart`, labels for menu
- [x] M11.2 Remove commented verification block + `api/claim-verification` import; swap primitives; resolve cycle with `ResourceActionsMenu`
- [x] M08.2 DICOM: `client.dicomWebRoot`/auth headers; remove token localStorage; opt-in dicom cache; remove `window.location.reload`; gate console logs; lazy boundary
- [x] M01.3 Wire `IceKitProvider` into viewer root; `clearIceKitCache()`
- [x] M12.1 Labels extraction pass (track per-module checklist in module 12)

**Gate P2** → user approval.

## P3 — Theme: Minimals → tokens
Exit: `rg "varAlpha|mainChannel|lighterChannel|customShadows|theme\.vars|minimal-shared|background\.neutral" src` empty; `variant="soft"` is allowed on lib `<Tag>`, forbidden on MUI Chip/Button (typecheck enforces); renders in default MUI theme, `createTheme({ cssVariables: true })`, `createIceTheme('light')`, and dark mode.
- [x] M03.2 Replace `varAlpha`/`theme.vars`/channels/customShadows/`--layout-nav-*`/`--mui-palette-*` across all modules
- [x] M02.3 Replace `Label variant="soft"` / `DateTimeLabel` remaining usages
- [x] M03.3 Verify theme modes (`theme-modes.test.tsx`: default MUI, MUI CSS-vars, Ice light, Ice dark)

**Gate P3**.

## P4 — Tests + anonymisation
Exit: `yarn test` green; scan green; label checklist complete.
- [x] M12.2 Port the 17 tests + `use-claim-confidence.test.ts` (client mocks, alias remap)
- [x] M12.3 Anonymise fixtures/tests/comments (module 12 §C)
- [x] M12.4 Create `src/__fixtures__` (synthetic bundles, `claim-detail`)
- [x] M12.5 New tests: provider smoke, client, primitives, `IntegratedViewer` smoke, TTE adapter paths, labels override
- [x] M12.6 `scripts/scan-sensitive.sh` (+ allowlist of public Kemkes system URLs)

**Gate P4**.

## P5 — Packaging, docs, CI
- [x] M13.1 tsup entries `index` + `dicom`, `tokens.css` copy, metafile check (no cornerstone in main)
- [x] M13.2 `examples/demo` Vite app (viewer, primitives, theming, TTE, DICOM sample)
- [x] M13.3 README full, CHANGELOG, CONTRIBUTING, SECURITY
- [x] M13.4 `.github/workflows/ci.yml` + `release.yml`
- [x] M13.5 `npm pack` install test (TS Vite app + plain JS app; ESM + CJS)
- [x] M13.6 `depcheck` / dependency audit

**Gate P5**.

## P6 — Publish via GitHub (explicit approval for each outward action)
- [ ] Verify git-install works locally (`yarn add file:`/git URL into scratch app; `dist` present after install — see module 13 "GitHub distribution")
- [ ] Create public GitHub repo, push `main`/`development`, branch protection
- [ ] Tag `v0.1.0` + GitHub Release (attach `npm pack` tarball); npm publish stays optional/later

## P7 — FE integration (see modules/14) — separate approval
## P8 — v1.0 shadcn+Tailwind migration — separate planning needed (new plan docs when reached)

---
## Blockers / open questions
None. Q1–Q7 resolved 2026-11-04 (HANDOFF.md §8, decisions D10–D16). Add new ones here with date.

## Session log (append newest at bottom; keep entries short)
| Date | Session | Done | Decisions / notes | Next |
|---|---|---|---|---|
| 2026-11-04 | 1 | Explored FE/BE; created scaffold + CLAUDE.md/AGENTS.md; PLAN.md; 14 module plans; HANDOFF/AUDIT/PROGRESS | Decisions D1–D9 in HANDOFF.md | Await approval of P1 |
| 2026-11-04 | 1 | Answered Q1–Q7; updated HANDOFF §8, PROGRESS, modules 04/10/11/13 | D10 GitHub distribution (no npm required), D11 keep add-to-cart, D12 full ClaimDetail, D13 dayjs, D14 `~/*` alias, D15 license Adiet, D16 public text OK | Await approval of P1 |
| 2026-11-04 | 2 | P1 done: git init; copied integrated-viewer (diff -r identical to FE) + claim-viewer (minus verification panel) + shared types/utils; added tokens, provider, labels, cache, client (+fetch adapter, 7 passing tests), ui primitives (Tag, Icon+34 bundled icons, DateTime, CopyableChip, Popover/usePopover, Breadcrumbs, ScrollArea, Chart), barrels; `~/*` alias works in tsc/vitest/tsup (no `~/` in d.ts); eslint adapted to `~/` | `shared/types/common.ts` trimmed to `CommonResponse`+`Paging` (rest was unrelated FE types). `format-number` now uses `setFormatNumberLocale` (provider sets it). CopyableChip default variant `filled` (was Minimals `soft`). 10 icons not in FE offline set (ic:round-fit-screen, ic:round-gps-fixed, ic:round-restart-alt, ic:round-tune, solar:ambulance/bus/chart-line-outline/thermometer/water-drops/wind-bold) → load online until bundled (todo in M02). `yarn typecheck` has ~304 errors, all inside the verbatim-copied `integrated-viewer/`+`claim-viewer/` (expected until P2); foundation files lint/typecheck/build clean | Gate P1 review → P2 |
| 2026-11-04 | 3 | P2: codemod (52 files) swapped Label/Iconify/DateTimeLabel/CopyableChip/Scrollbar/Popover/Breadcrumbs/Chart and `src/*` → `~/ui`/`~/shared`; hooks (`use-encounter-data`, history, provenance, imaging, dicom viewer, sep-card, history panel) now use `useIceClient()`; encounter cache opt-in via provider; TTE: `TteAdapter`+`useTte()` (non-throwing), `TteCartPanel`, QR dialog/panel/hook/payload util deleted, signature dialog actions via `renderSignatureActions`; evidence-drawer `offsetLeft`; DICOM: `client.baseUrl`/`getImagingStudyDicom`, `configureCornerstoneAuth`, dead `dicom-cache.ts` + `cornerstone-image-loader.ts` + legacy dicom-helpers fetchers deleted (dicomweb-client dep dropped), reload button → `onRequestReload`; locale via `shared/locale.ts` (`getActiveLocale`); `console.log`s removed; claim-viewer verification block removed; view-json/simulation contexts copied to `integrated-viewer/contexts/`; tests ported to mock `IceClient` (18 files / 175 tests pass); staging URL in history test scrubbed | `api/claim-verification` import turned out to live only in the excluded panel (Q resolved). Per D11 the existing 'Buat TTE'/open-cart buttons are kept as-is (they call adapter highlight/openCart); `onToggleResource` is typed but no new button added yet. Typecheck: 0 non-theme errors; 68 remaining errors are all theme (`theme.vars`, `customShadows`, `minimal-shared`, `variant="soft"`) = P3. Main `src/index.ts` does NOT yet export IntegratedViewer/hooks (waiting for P3 typecheck + lazy DICOM boundary M08). Not committed | Gate P2 review → P3 |
| 2026-11-05 | 4 | Parallel execution of P2 close-out + P3 via 6 Claude task workers (W1–W6); lint baseline fixed; non-throwing useLabels + area label maps; softSx, neutralBg, iceShadow utils; lazy DICOM boundary in emr-detail + integrated-viewer; registerResourceRenderer added; theme-modes test across 4 theme variants; 21 test files / 184 tests pass; typecheck & lint pass; index exports IntegratedViewer, ClaimViewer, registerResourceRenderer | Disjoint file ownership across 6 workers on shared tree; commits path-scoped per worker context; Tag variant="soft" preserved on lib Tag | Gate P3 approval (do not start P4 without approval) |
| 2026-11-10 | 5 | Verified state at P3 close: typecheck/lint/build green, 21 files / 184 tests pass, no Minimals theme refs in src, main bundle has no cornerstone (lazy `dicom-viewer` chunk). Added `.claude/skills/lint-before-commit` (lint:fix + fm:fix + lint before commit); CLAUDE.md allows known typecheck/build errors only until P3 (now moot) | P4 entry notes: do a real pass for hardcoded UI strings outside `provider/labels/` (rough grep hit 54 files, mostly false positives); 10 icons still load online (decide whether to bundle); history must be squashed/recreated before any push (unscrubbed FE fixtures); CLAUDE.md edit and `.claude/` uncommitted | Await approval of P4 |
| 2026-11-10 | 6 | P4: `scripts/scan-sensitive.sh` + `yarn scan` (non-allowlisted kemkes hosts, staging/hospital names, SEP/card/13+ digit numbers, tokens/JWT/long base64, secrets, internal route names in src); anonymised tests (SEP/card numbers → all-zero ids, UUIDs → `00000000-0000-4000-8000-…`, doctor/hospital names, hospital URL, real JWT replaced by runtime-built synthetic one, coordinates generalised) and docs (staging hosts/names → placeholders); `/console-api` → `/api` in comments; `claimDetail` endpoint `/eklaim/{sep}/detail` → `/claims/{sep}/detail`; `src/__fixtures__` (ids, bundle-minimal, claim-detail, README); new tests: provider, TTE adapter (`useTte`), ui primitives, `IntegratedViewer` smoke (labels override + client tests already existed) | `tte-signing-payload` test intentionally gone (payload util removed in P2). Only `bundle-minimal` created, no `bundle-full.json` / generator script. Claim-detail endpoint path changed: the FE host must map it in P7 (nothing in the lib calls it yet). `KELAS A RSCM` tariff label kept (documented exclusion) | Gate P4 review; history squash before any push |
| 2026-11-10 | 7 | P5: tsup `metafile` + `scripts/check-bundle.mjs` (`yarn check:bundle`, main entry has no static cornerstone); `/dicom` entry now exports `DicomViewer`, `initCornerstone`, `configureCornerstoneAuth`; `files` excludes metafiles; README (install, backend contract, theming, labels, PHI, DICOM, TTE), CHANGELOG, CONTRIBUTING, SECURITY; `.github/workflows/ci.yml` + `release.yml` (tarball release + `<tag>-dist` tag carrying dist; npm publish disabled); `examples/demo` Vite app (mock client from fixtures; builds, DICOM in its own chunk); install tests from `npm pack` tarball: ESM + CJS import OK, TS types OK under bundler and node16 (CJS and ESM consumers); depcheck: no unused deps | Found + fixed 2 packaging bugs via the install test: `dayjs/plugin/*` imports needed `.js` for Node ESM; `exports` needed per-condition `types` (`.d.cts` for require). Not verified: workflows have never run on GitHub; demo not opened in a browser (build only); no Vite-TS consumer app (used tsc + node); `-dist` tag flow untested; demo `yarn.lock` is new; docs/ still ships in the public repo | Gate P5 review; P6 needs explicit approval per outward action |
| 2026-11-10 | 8 | Audit fixes, one commit each: sanitize FHIR narrative HTML (DOMPurify), remove dead dicom cache option, createFetchRequest empty-body fix + tests, bundle all icons offline, release workflow guards, typed IceClient, dead comments removed. 203 tests pass. |

_Proposed (not started): external consumer-check app `ice-demo` at `~/Sites/ice-demo` (PRD/TSD in its `docs/`). Awaiting approval of layout and M1._
- 2026-11-12: console look ported — `createIceTheme` now mirrors the claims-console theme (palette, Public Sans/Barlow, shadows, mixins, component overrides in `src/tokens/theme`); `IceKitProvider` has a `theme` prop (default scoped ice theme). Restored `primary.lighter`/`info.lighter`/`customShadows` fidelity via `tone`/`iceShadow`; `CopyableChip` default is soft again. Uncommitted.

- 2026-12-08: sync-1 — ported FE viewer changes since 2026-11-04 (G1–G8, see CHANGELOG). 3-way merged from FE git (base 569d761). Hospital codes removed from the lib (`tteMandatoryFacilityCodes`); `saveClaimConfidence` → `onConfidenceComputed`; FE test `charge-item-table.test.ts` (`formatChargeItemDecimal`) not ported: it imports a function that no longer exists in the FE. Uncommitted.
- 2026-12-25: sync-2 — ported FE medication table (a6f7208, 7cabf6a, dfde643) and removed the cross-encounter fetch (6bbd082). Workflow: feature/refactor -> `development` -> release on `main`.
