# 07 — Cost detail

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M07.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 copy / P2–P3 decouple. **Depends on:** 02, 03, 04. **Low risk — good first module to migrate end-to-end.**

## Scope
`cost-detail/`: `encounter-cost-detail.tsx` (250), `cost-detail-utils.ts` (224), `components/{charge-item-table,charge-items-section,invoice-cards,index}.tsx`, `index.ts`; tests `cost-detail-utils.test.ts`, `encounter-cost-detail.test.ts`.

## Coupling
- `ViewJsonProvider` (set up in `encounter-cost-detail.tsx`) → lib provider.
- `Label`/`Iconify`/`DateTimeLabel` → primitives (02).
- `fNumber` (`format-number`) with `id-ID`/IDR → provider locale/currency.
- Hardcoded Indonesian ("Harga Satuan (Rp)", …) → labels.

## Tasks
1. Copy dir; swap imports; labels extraction for table headers.
2. Port 2 tests unchanged except path alias.
3. Add render test: synthetic ChargeItem/Invoice bundle → table rows, totals.

## Acceptance
Tests green; renders with default MUI theme; currency override works (`currency="USD"`).

## Risks
Currency/rounding behaviour: keep `cost-detail-utils` byte-identical; only formatting entry points change.
