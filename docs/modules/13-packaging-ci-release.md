# 13 — Packaging, demo, CI/CD, release

> **Session context:** read `docs/HANDOFF.md` first, then this file. Task ids `M13.*` live in `docs/PROGRESS.md` (update there). FE sources are READ-ONLY under `/Users/irfams/Documents/private/console/claims-console-fe/src/`; facts/counts in `docs/AUDIT.md`. Work in `/Users/irfams/Documents/private/console/ice-kit-ui`. Stop at phase gates.

**Phase:** P5 (build/CI) / P6 (publish). **Depends on:** all.

## Build
- tsup entries `index`, `dicom`; ESM + CJS + d.ts; sourcemaps; externals = react, react-dom, @mui/material, @emotion/*, @tanstack/react-query, optional peers.
- `tokens.css` copied to `dist/` via `onSuccess` (or `tsup` `loader` + copy); `exports["./tokens.css"]`.
- Verify: `tsup --metafile` — main entry has no `@cornerstonejs`; `sideEffects` only css.
- Dependencies (non-peer): `dayjs`, `@iconify/react`, `dicomweb-client` (optional peer instead), `qrcode.react` NOT needed after QR removal; `es-toolkit` only if still used. Audit with `depcheck`.

## Demo (`examples/demo`, not published)
Vite + React 19 + MUI; mock `IceClient` backed by `src/__fixtures__`; pages: Viewer, Primitives, Theming (default vs `createIceTheme` vs dark), TTE adapter, DICOM (public sample). Also used for manual regression vs FE.

## Docs
README sections: Install, Peer deps, Quick start (provider + client with axios and with fetch), Props, Client endpoint contract (BE routes), Theming/tokens, Labels, Caching & PHI notice, DICOM setup, TTE adapter, Roadmap (shadcn), Contributing, License, Organization. `CHANGELOG.md` (Keep a Changelog). `SECURITY.md`/`CONTRIBUTING.md` small.

## CI (`.github/workflows/ci.yml`) — mirror FE job
checkout@v4 → setup-node@v4 (node 20, yarn cache) → `yarn install --frozen-lockfile` → `yarn lint` → `yarn typecheck` → `yarn test` → `yarn build` → `scripts/scan-sensitive.sh` → `npm pack --dry-run`. Triggers: push/PR to `main`, `development`.

## GitHub distribution (Decision D10 — primary channel; npm optional)
Consumers install straight from the public repo: `yarn add github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.0` (or `npm i github:…#v0.1.0`). Git installs do not run `tsup` unless configured, so pick one and prove it in P5/P6 with a scratch app:
1. **Committed `dist` on release tags (recommended, most robust):** release workflow builds, force-adds `dist/` in a detached release commit, tags `vX.Y.Z` on it. `main` keeps `dist` ignored.
2. `prepare` script (`"prepare": "tsup"`) — yarn 1/npm build on git install; requires devDeps (tsup, typescript) to be installed during prepare; slower and fragile in CI of consumers.
3. GitHub Release asset: attach `npm pack` tarball; install by tarball URL.
`package.json`: keep `files:["dist"]`; `exports` unchanged; no `publishConfig` needed unless npm later. Document install snippets (all three) in README. Peer deps still apply.

## Release (`release.yml`)
On tag `v*`: lint, typecheck, test, build; create GitHub Release with tarball (and the tag-with-dist commit per option 1). `npm publish` step is optional and disabled by default (needs `NPM_TOKEN`; enable only if the user later wants npm).

## Pre-publish checklist (P6, needs explicit approval)
- [ ] Git-install verified in a scratch Vite app (TS) and a plain JS app (ESM + CJS)
- [ ] Sensitive scan clean; fresh git history (no FE history)
- [ ] LICENSE holder stays "Adiet" (D15, confirmed)
- [ ] README PHI/caching disclaimer
- [ ] `npm pack` installed into scratch Vite TS app + plain JS app; ESM/CJS both import
- [ ] Create GitHub repo (public), push `main`, branch protection, add secrets
