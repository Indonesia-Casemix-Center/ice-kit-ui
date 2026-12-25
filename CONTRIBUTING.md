# Contributing

## Setup
Node >= 20, yarn 1.22.x.

```bash
yarn install
```

## Before opening a PR
```bash
yarn lint:fix && yarn fm:fix
yarn lint && yarn typecheck && yarn test && yarn scan && yarn build && yarn check:bundle
```

## Rules
- **No PHI or internal data.** Fixtures must be synthetic (see `src/__fixtures__`). `yarn scan` blocks real-looking SEP/card numbers, staging hosts, tokens and similar.
- **No app coupling.** Data and behaviour come through `IceKitProvider` (client, adapters, labels). Do not import a host app, router or auth library.
- **Theme-agnostic.** Use `theme.palette`, `alpha()` and `--ice-*` tokens with fallbacks.
- **Labels.** User-visible text goes through the labels map (`src/provider/labels`).
- Do not import Cornerstone from the main entry; keep it behind the lazy DICOM boundary.

## Commits and branches
Conventional Commits with scope (`feat(client): ...`). 
- Branch from `development` as `feature/*` or `refactor/*`, and open the PR against `development`.
- Release: merge `development` into `main`, then push the `vX.Y.Z` tag on `main`.
