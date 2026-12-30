# ice-kit-ui

Public React library extracted from `claims-console-fe` (`integrated-viewer` + `claim-viewer`). Org: Indonesia-Casemix-Center.

## Start of every session (multi-session project)
1. Read `docs/HANDOFF.md` (resume protocol, decisions D1–D9, open questions) then `docs/PROGRESS.md` (what's done / next task).
2. Read only the relevant `docs/modules/NN-*.md`; facts about the FE source are in `docs/AUDIT.md`; phase overview in `docs/PLAN.md`.
3. At session end update `docs/PROGRESS.md` (checkboxes + session-log row). Never end with a red tree unless logged.
4. Do not start a new phase without user approval.

## Hard rules
- **Public repo: no PHI or internal data.** No real patient, doctor, hospital, SEP, BPJS card numbers, resource UUIDs, staging hosts (`*.dto.kemkes.go.id`), tokens, or `.env` values. Fixtures must be synthetic.
- **No app coupling.** Never import from the FE app (`src/lib/axios`, `src/api/*`, `src/auth/*`, `src/providers/*`, `src/global-config`, `react-router`, `minimal-shared`). Data and behaviour come through `IceKitProvider` (client, adapters, labels).
- **Theme-agnostic code, console-faithful default look.** `IceKitProvider` scopes `createIceTheme` (a plain-value port of the console theme, no CSS vars) unless `theme="inherit"`. Viewer code must still work on any MUI theme. No `theme.vars.*Channel`, `varAlpha`, `customShadows`, or `variant="soft"`. Use `theme.palette`, MUI `alpha()`, and `--ice-*` CSS tokens (named to map onto shadcn vars for the v1.0 migration).
- **PHI caching is opt-in** and uses `ice-kit:`-namespaced storage keys.
- `claim-verification-panel` is NOT part of this library.
- UI text defaults stay Indonesian but go through the `labels` map; no new hardcoded strings outside it.

## Conventions (match claims-console-fe/be)
yarn 1.22.22, node >=20, TS strict, ESLint flat config, Prettier (singleQuote, width 100, es5 commas, lf), vitest + happy-dom + testing-library. Conventional Commits with scope (`feat(client): ...`). Branches: `feature/*` or `refactor/*` -> PR into `development` -> release on `main` (tag `vX.Y.Z`). MIT, Copyright (c) 2025 Console Developer.

## Commands
`yarn lint` · `yarn typecheck` · `yarn test` · `yarn scan` · `yarn build` must pass before a commit. Always run the `lint-before-commit` skill first (`yarn lint:fix` + `yarn fm:fix`, then `yarn lint`). `grep -rn "from 'src/" src` must return nothing once migration finishes.

## Workflow
Work one PLAN.md phase at a time and stop for user approval at each gate. Keep `claims-console-fe` untouched until phase P7. Ask before any outward-facing action (creating the GitHub repo, pushing, npm publish).
