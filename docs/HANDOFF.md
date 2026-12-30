# HANDOFF — read this first in every new session

This work spans many sessions. A fresh session has NO memory of earlier ones. Everything needed is in this repo's `docs/` plus the read-only FE/BE repos.

## 1. Resume protocol (do this every session)
1. Read `CLAUDE.md` (rules) → this file → `docs/PROGRESS.md` (what is done / next).
2. Pick the first unchecked task in the **current phase** of PROGRESS.md. Read only that task's module doc (`docs/modules/NN-*.md`) and, if needed, `docs/AUDIT.md`.
3. Do the work. Run the verification commands (§5). Never leave the tree red at session end — if you must stop mid-task, mark it `[~]` and write what is half-done in the **Session log**.
4. Update PROGRESS.md (check boxes, add a session-log entry: date, tasks done, decisions, blockers, next step).
5. Stop at the phase gate and ask the user for approval before starting the next phase. Never do outward-facing actions (GitHub repo creation, push, npm publish, FE edits) without explicit approval.

## 2. Project in one paragraph
Extract the FE app's `integrated-viewer` (FHIR encounter/EMR/cost/DICOM/provenance viewer, ~112 files, ~26.6k lines) and `claim-viewer` (+ `claim-confidence-dock`) into a standalone, public React library `@indonesia-casemix-center/ice-kit-ui` (repo `Indonesia-Casemix-Center/ice-kit-ui`), usable in other React/JS projects. The claim verification panel (`claim-verification-panel.tsx`) is NOT included and stays in the FE.

## 3. Locations
| What | Path |
|---|---|
| New library (work here) | `/Users/irfams/Documents/private/console/ice-kit-ui` |
| FE source (READ-ONLY until P7) | `/Users/irfams/Documents/private/console/claims-console-fe` |
| FE viewer sources | `…/claims-console-fe/src/components/integrated-viewer/` and `…/src/components/claim-viewer/` |
| FE app modules it depends on | `…/src/{api,lib,providers,components,utils,types,constants,global-config.ts,auth}` |
| BE (read-only, endpoint contract) | `/Users/irfams/Documents/private/console/claims-console-be` (`router/router.go`, `internal/handler/*`) |
| DKE workflow doc (not in either repo) | `/Users/irfams/Documents/private/console/docs/DKE-WORKFLOW.MD` |
| Original approved plan | `/Users/irfams/.claude/plans/i-want-to-create-mossy-pond.md` (may be gone; this docs/ folder supersedes it) |

FE and BE are separate git repos (remotes `github.com/Indonesia-Casemix-Center/claims-console-{fe,be}`). `ice-kit-ui` is NOT yet a git repo.

## 4. Decisions log (user-approved — do not re-litigate)
| # | Decision |
|---|---|
| D1 | Repo + package name `ice-kit-ui`, npm `@indonesia-casemix-center/ice-kit-ui`, org Indonesia-Casemix-Center, public GitHub. |
| D2 | Library = `integrated-viewer/` + `claim-viewer/` (incl. `claim-confidence-dock`). **Excludes** `claim-verification-panel.tsx`. |
| D3 | Data access via props/adapters + provider (`IceKitProvider`, `IceClient`) **plus** optional bundled `createIceClient` matching current BE endpoints. |
| D4 | TTE signing: include only the cart **list + jump to related resource**; signing/QR/websocket/reset-provenance stay in the FE (host injects via `TteAdapter`). |
| D5 | Design: tokenize (`--ice-*` CSS vars, shadcn-aligned names). **Phased**: v0.x stays on MUI (theme-agnostic, no Minimals); v1.0 migrates to shadcn+Tailwind. |
| D6 | PHI-bearing browser caches are opt-in (off by default), `ice-kit:` namespaced keys. |
| D7 | Fresh git history for the new repo (never filter-copy FE history). |
| D8 | Conventions mirror FE/BE: yarn 1.22.22, node ≥20, TS strict, ESLint 9 flat, Prettier (singleQuote, 100, es5, lf), vitest 3 + happy-dom + testing-library, Conventional Commits with scope, branches `main`/`development`/`feature/*`, MIT "Copyright (c) 2025 Adiet". |
| D9 | Execution is gated: user approves each phase. The user has explicitly said: **do not execute before approval.** Planning docs/scaffold were approved; P1 onward needs approval (see PROGRESS.md for current status). |

## 5. Verification commands (run from `ice-kit-ui/`)
```bash
yarn install            # first time / after dep changes
yarn lint
yarn typecheck          # tsc --noEmit
yarn test               # vitest run
yarn build              # tsup
grep -rnE "from '(src|\.\./\.\./\.\./)" src          # app coupling — must be empty by end of P2
grep -rnE "varAlpha|mainChannel|lighterChannel|customShadows|variant=\"soft\"|theme\.vars|minimal-shared|react-router|axios|global-config" src   # must be empty by end of P3
bash scripts/scan-sensitive.sh                         # exists after M12 (P4)
```
Copy fidelity check (use after moving a file, before editing): `diff <(sed ... FE file) <(lib file)` or `diff -r` on untouched subtrees — proves no accidental changes.

## 6. Working rules that bite
- Mechanical first, refactor later: copy → fix imports → fix theme → tests green → only then restructure. Big files (`integrated-viewer.tsx` 1418, `soap-mapper.ts` 2197, `fhir-helpers.ts` 1407, `resume-card.tsx` 1098, `dicom-viewer.tsx` 846) must not be rewritten.
- Clinical/domain strings and mapping logic must stay byte-identical; only formatting entry points (locale/currency) change.
- FE import alias `src/*` does not exist in the lib. Use the `~/*` alias (D14) for intra-library imports; it must be configured in tsconfig `paths`, vitest, and tsup, and the built `.d.ts` must contain no `~/` specifiers.
- No real data anywhere: synthetic fixtures only (see module 12 §C list of files to scrub).
- `useTteSigningCart` (FE) throws without its provider; the lib's `useTte()` must never throw.
- React ≥ 19.2 is required (`<Activity>`); this is a documented peer requirement.
- Use the subagents sparingly; exploration of FE files can be done with Read/Grep directly.

## 7. Glossary
DKE = Dokumen Klaim Elektronik (electronic claim document, FHIR bundle). SEP = Surat Eligibilitas Peserta (BPJS eligibility letter; claim id). TTE = tanda tangan elektronik (e-signature). Faskes = health facility. EMR/RME = rekam medis elektronik. SPRI = surat perintah rawat inap. DICOM/MPR = imaging / multi-planar reconstruction. Kemkes/SatuSehat = MoH FHIR platform (public code systems OK to publish).

## 8. Resolved questions (answered by user 2026-11-04) → decisions D10–D16
| Id | Answer | Consequence |
|---|---|---|
| Q1 (D10) | **Distribute from the public GitHub repo; npm not required.** Consumers install with `yarn add github:Indonesia-Casemix-Center/ice-kit-ui#vX.Y.Z` (or git URL / GitHub release tarball). npm publish is optional/later. | Package must be installable from git: see module 13 "GitHub distribution". Keep `name` scoped in package.json (harmless), drop `publishConfig`/npm release workflow from the critical path. |
| Q2 (D11) | **Keep** per-resource "add to TTE cart" buttons, shown only when the adapter provides `onToggleResource`. | Module 10. |
| Q3 (D12) | **Publish the full `ClaimDetail` type** (314 lines). | Module 04/11: copy as-is, but still scan its comments/examples for real data in P4. |
| Q4 (D13) | **Keep `dayjs`** as a runtime dependency. | Module 04/13. |
| Q5 (D14) | **`~/*` alias** → `./src/*`. | Configure in tsconfig `paths`, vitest (`resolve.alias`), tsup/esbuild; verify emitted `.d.ts` has no unresolved `~/` (module 13 / M00.2). |
| Q6 (D15) | LICENSE holder stays **"Adiet"** (MIT, 2025). | Superseded 2026-12-28: the holder is now "Console Developer". |
| Q7 (D16) | Indonesian DKE/clinical text and public Kemkes/SatuSehat URLs are **OK to publish**. | Still scrub staging hosts and real-looking identifiers (module 12 §C). |

No open questions remain. Add new ones here with date.
