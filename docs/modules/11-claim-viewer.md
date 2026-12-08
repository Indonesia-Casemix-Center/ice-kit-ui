# 11 — Claim viewer and claim confidence dock

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M11.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 copy / P2 decouple. **Depends on:** 01, 02, 04, 06 (`ResourceActionsMenu`).

## Scope (from FE `claim-viewer/`)
- `claim-viewer.tsx` (default export `ClaimViewer`)
- `claim-confidence-dock/{claim-confidence-dock.tsx, use-claim-confidence.ts, use-claim-confidence.test.ts, index.ts}`
- **Excluded:** `claim-verification-panel.tsx` (stays in FE; already commented out in `claim-viewer.tsx` ~lines 255–262 under "TODO : TO BE REVIEWED LATER").

## Known coupling
- Import cycle: `integrated-viewer.tsx` → `claim-viewer`/`claim-confidence-dock` → back to `ResourceActionsMenu` in integrated-viewer. In the lib both live under `src/`, so import `ResourceActionsMenu` from `src/integrated-viewer/emr-detail/...` via a shared barrel to avoid circular runtime import (or move the menu to `src/ui/`).
- `claim-viewer.tsx` imports: `format-*` utils, `copyable-chip`, `date-time-label`, `../label/label`, and **`api/claim-verification`** (2 matches across the two dirs in the grep: one is the excluded panel; **verify the other** — likely a type/import in `claim-viewer.tsx` tied to the commented block; delete with the block).
- `use-claim-confidence.ts` imports `EncounterEverythingBundle` and `fhir-helpers`; dock uses `iconify`, `constants/terminology`.
- Props contract with `IntegratedViewer`: `hideClaimSection`, `onClaimLoaded`.

## Tasks
1. Copy dir (minus panel); remove the commented verification block and any verification imports/types.
2. Swap `Label`/`Iconify`/`DateTimeLabel`/`CopyableChip`; labels extraction (Indonesian: "Klaim", …).
3. Resolve cycle with `ResourceActionsMenu`.
4. Port `use-claim-confidence.test.ts`; add render test for `ClaimViewer` with synthetic `ClaimDetail`.
5. Define exported `ClaimDetail` shape (public API, documented) — it is the host's contract for `fetchStrategy`.

## Acceptance
No `claim-verification` references; viewer + dock render from synthetic data; `hideClaimSection` hides both.

## Risks
`ClaimDetail` (314-line type) is BPJS-claim specific. **Decision D12: publish the full type** (copied in module 04). During P4 scan its comments/examples for real data.
