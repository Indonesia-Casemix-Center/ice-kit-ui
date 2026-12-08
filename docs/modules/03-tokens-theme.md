# 03 — Design tokens and theming

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M03.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P1 (create) / P3 (apply). **Depends on:** none. **Blocks:** 02, 06–11.

## Goal
Remove Minimals theme dependencies and define a token layer that works with any MUI theme today and maps 1:1 onto shadcn CSS variables for v1.0.

## Current coupling to remove (from audit)
- `theme.vars.palette.*` (32 refs; 14× `primary.mainChannel`, 3× `primary.lighterChannel`, grey/divider) — needs MUI CSS-vars mode + Minimals channels.
- `varAlpha()` from `minimal-shared` (32 refs).
- `variant="soft"` (24 refs, via `Label`).
- `theme.customShadows?.z1/z8` (3 places, `integrated-viewer.tsx:514`, `dicom-viewer.tsx:487`, `death-certificate-card.tsx:189`).
- `var(--layout-nav-*)` + `settings.navLayout` in `evidence-drawer.tsx:25-37`.
- `var(--mui-palette-text-primary…)` (3 refs).

## Files
```
src/tokens/tokens.css          :root{ --ice-* } + .dark overrides
src/tokens/tokens.ts           typed token names
src/tokens/create-ice-theme.ts createIceTheme(overrides?) -> MUI theme
```

## Token set (shadcn-aligned names)
| ice token | shadcn equivalent | MUI mapping |
|---|---|---|
| `--ice-background`, `--ice-foreground` | `--background/--foreground` | `palette.background.default/text.primary` |
| `--ice-card`, `--ice-card-foreground` | `--card` | `palette.background.paper` |
| `--ice-primary(+-foreground)` | `--primary` | `palette.primary.main/contrastText` |
| `--ice-secondary`, `--ice-muted(+-foreground)`, `--ice-accent` | same | grey/action.hover |
| `--ice-success/warning/info/destructive` | (extended) | `palette.*.main` |
| `--ice-border`, `--ice-ring` | `--border/--ring` | `palette.divider` |
| `--ice-radius` | `--radius` | `shape.borderRadius` |
| `--ice-shadow-sm/md` | shadow utilities | replaces `customShadows.z1/z8` |
| `--ice-font-sans/mono` | font vars | typography.fontFamily |

## Rules for components
- Use `theme.palette.*` + `alpha()` from `@mui/material/styles`; for token-only styling use `var(--ice-*, fallback)` with a fallback equal to the MUI value so it works without importing `tokens.css`.
- Never read `theme.vars` / `*Channel` / `customShadows`.
- `evidence-drawer`: replace layout vars with `offsetLeft` prop (default 0).

## Tasks
1. Write tokens + `createIceTheme` (light/dark); test that mapping yields expected palette values.
2. Codemod (manual review) replacing the patterns above; track with `rg` counts to zero.
3. Document theming in README (use `createIceTheme`, or bring your own MUI theme, or override CSS vars).

## Acceptance
`rg -n "varAlpha|mainChannel|lighterChannel|customShadows|theme\.vars|minimal-shared|background\.neutral" src` returns nothing; `variant="soft"` is allowed on lib `<Tag>`, forbidden on MUI Chip/Button (typecheck enforces), because `<Tag>` implements `soft` itself and 18 usages are valid; renders correctly in default MUI theme, `createTheme({ cssVariables: true })`, `createIceTheme('light')`, and dark mode (`theme-modes.test.tsx`).
## Risks
Hard-coded hex colors in `OrthogonalVolumeLayout.tsx` (fine) — leave; CSS-vars vs. non-CSS-vars MUI modes → test both.
