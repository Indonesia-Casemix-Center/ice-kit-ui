# 02 — UI primitives (`src/ui/`)

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M02.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 (create) / P3 (finish theme-agnostic). **Depends on:** 03, 04. **Blocks:** 06–11.

## Goal
Replace Minimals-specific shared components with small lib-owned primitives built on plain MUI + tokens. Usage counts in the viewer code drive priority.

| FE component (uses) | Lib primitive | Notes |
|---|---|---|
| `components/label` (25) | `Tag` | variants `soft/filled/outlined` implemented with `alpha(theme.palette[c].main, …)`; colors default/primary/info/warning/error/success. This is the "soft" look without custom MUI variant augmentation. |
| `components/iconify` (24) + `register-icons` (1) | `Icon` | `@iconify/react` with an **offline bundled subset** of the ~39 icons actually used (generate list via grep, store as `icons.ts`). Export `IconName` type (replaces `IconifyName` in `tte-status-label`). |
| `components/date-time-label` (20) | `DateTime` | `Tag`-wrapped `fDateTime`, uses provider `locale`. |
| `components/copyable-chip` (11) | `CopyableChip` | pure MUI; copy as-is, no theme coupling. |
| `components/custom-popover` (1) | `Popover` | MUI Popover + arrow; only used by `resource-actions-menu`. |
| `components/custom-breadcrumbs` (1) | `Breadcrumbs` | no react-router; props `links[{name,label?,href?}]`, `renderLink?`, `onNavigate?`. |
| `components/scrollbar` (1) | `ScrollArea` | CSS `overflow:auto` + token-styled scrollbar (drops `simplebar-react`). |
| `components/chart` (1) | `Chart` | thin lazy wrapper around optional peer `react-apexcharts`; only for `icu-cardex-chart`. |

## Tasks
1. Grep each primitive's props actually used in `integrated-viewer/` and `claim-viewer/`; implement only those (avoid porting the full Minimals API).
2. Build icon subset script `scripts/gen-icons.mjs` (reads used names, emits `icons.ts`); commit output.
3. Implement each primitive with unit/render tests (default MUI theme and `createIceTheme()`).
4. Replace imports in consumers (done in P2/P3 per module doc).
5. `Chart`: dynamic import; render a fallback message if peer missing.

## Acceptance
- No `minimal-shared`, `simplebar-react`, `react-router`, or `es-toolkit` dependency.
- Primitives render in a plain `ThemeProvider` with `createTheme()` (no CSS-vars mode required).
- Storybook-free: visual check via `examples/demo` page "Primitives".

## Risks
- Visual drift from current FE look → compare screenshots of Tag/DateTime/Breadcrumbs side by side in demo.
- Iconify names not in subset silently render blank → add a dev-only warning + test that every `<Icon name>` string in src exists in `icons.ts`.
