<div align="center">

<img src="docs/assets/logo.svg" width="112" alt="ice-kit-ui logo">

<h1>ice-kit-ui</h1>

<p><strong>React components for Indonesian casemix claims and FHIR encounters: EMR, cost, DICOM and TTE history in one viewer.</strong></p>

<p><em>Bring your own backend. Zero app coupling. Lazy-loaded DICOM. Privacy by default.</em></p>

<a href="https://github.com/Indonesia-Casemix-Center/ice-kit-ui/releases/latest"><img src="https://img.shields.io/badge/INSTALL-ice--kit--ui%20v0.1.2-00A76F?style=for-the-badge&labelColor=4a4a4a" alt="Install ice-kit-ui v0.1.2"></a>

<br><br>

<a href="https://github.com/Indonesia-Casemix-Center/ice-kit-ui/actions/workflows/ci.yml"><img src="https://github.com/Indonesia-Casemix-Center/ice-kit-ui/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
<img src="https://img.shields.io/badge/version-0.1.2-00A76F" alt="Version 0.1.2">
<img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19">
<img src="https://img.shields.io/badge/MUI-7-007FFF?logo=mui&logoColor=white" alt="MUI 7">
<img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript strict">
<a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License MIT"></a>

<p>
  <a href="#features">Features</a> ·
  <a href="#installation">Install</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#documentation">Docs</a> ·
  <a href="#contributing-and-security">Contributing</a>
</p>

</div>

> **Status: pre-release (`0.x`).** The API can still change between minor versions. Built on MUI 7; a shadcn + Tailwind version is planned for 1.0.

## Contents

- [Features](#features)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Backend contract](#backend-contract)
- [Configuration](#configuration)
- [Documentation](#documentation)
- [Development](#development)
- [Contributing and security](#contributing-and-security)
- [Roadmap](#roadmap)
- [License](#license)

## Features

- **`IntegratedViewer`**: encounter timeline with SOAP, resume, surgical note (with safety checklist), anesthesia, delivery and death-certificate cards, and FHIR resource renderers (observations, conditions, allergies, risk assessments, medications, procedures, documents, and more).
- **Cost detail**: per-encounter billing status (not invoiced, partially invoiced, invoiced), charge-item table with sorting, and invoice totals.
- **Provenance and TTE history**: signature status per resource and per historical version, with an adapter for the host's signing cart.
- **`ClaimViewer`** and a claim-confidence dock that scores claim completeness across 12 dimensions.
- **DICOM viewer** (stack and MPR), loaded lazily so the main bundle never pulls in Cornerstone.
- **Bring your own backend**: a small `IceClient` interface, a fetch helper, and an OpenAPI description of the expected routes.
- **Theming and i18n**: console-faithful default theme, `--ice-*` design tokens, Indonesian default labels that you can override per key.
- **Privacy by default**: no persistence unless you opt in; fixtures are synthetic and `yarn scan` guards against leaking real identifiers.

## Installation

The package is distributed from GitHub. Pick one:

```bash
# 1. Release tag that carries a built dist (recommended)
yarn add github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.2-dist
npm install github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.2-dist
bun add github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.2-dist

# 2. Tarball attached to the GitHub Release
yarn add https://github.com/Indonesia-Casemix-Center/ice-kit-ui/releases/download/v0.1.2/indonesia-casemix-center-ice-kit-ui-0.1.2.tgz
```

The plain `#v0.1.2` tag has no `dist/` (it is gitignored on `main`); use the `-dist` tag or the tarball.

### Requirements and peer dependencies

Node 20 or newer.

| Kind | Packages |
|---|---|
| Required | `react`, `react-dom` (19), `@mui/material` (7), `@emotion/react`, `@emotion/styled`, `@tanstack/react-query` (5) |
| Optional | `apexcharts` + `react-apexcharts` (charts); `@cornerstonejs/core`, `@cornerstonejs/tools`, `@cornerstonejs/dicom-image-loader`, `@cornerstonejs/streaming-image-volume-loader` (DICOM) |

"Optional" means optional at runtime. Charts and the DICOM viewer load these packages with a dynamic `import()`, and bundlers (Vite, webpack, Bun) fail to resolve a missing package even when that code never runs. **If you bundle your app, install all of them.** npm and Bun install the required peers automatically but never the optional ones; yarn 1 installs none.

For the exact typography also install `@fontsource-variable/public-sans` and `@fontsource/barlow`.

## Quick start

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  IceKitProvider,
  IntegratedViewer,
  createIceClient,
  createFetchRequest,
} from '@indonesia-casemix-center/ice-kit-ui';

const queryClient = new QueryClient();
const client = createIceClient({
  request: createFetchRequest({
    baseUrl: '/api',
    headers: () => ({ Authorization: `Bearer ${getToken()}` }),
  }),
  baseUrl: '/api', // used for direct DICOM fetches
});

export function ClaimPage({ sep }: { sep: string }) {
  return (
    <QueryClientProvider client={queryClient}>
      <IceKitProvider client={client}>
        <IntegratedViewer
          fetchKey={sep}
          fetchStrategy={async () => (await client.getClaimDetailBySep!(sep))!}
          breadcrumbConfig={{ heading: 'Claim detail', links: [] }}
        />
      </IceKitProvider>
    </QueryClientProvider>
  );
}
```

With axios, pass your instance as `request` (it only needs `({ method, url, params, data, signal }) => Promise<{ data }>`).

**Without claim data**: to view encounters only, pass `encounterIds` instead of `fetchStrategy`. The claim sections are hidden and bundles come from `client.getEncounterEverything` (or your `fetchEncounterBundles`).

```tsx
<IntegratedViewer encounterIds={ids} breadcrumbConfig={{ heading: 'Encounter Viewer', links: [] }} />
```

## Backend contract

`createIceClient` calls these routes relative to your `request` base URL. If your backend differs, implement the `IceClient` interface yourself. The full description is in [`docs/guide/openapi.yaml`](./docs/guide/openapi.yaml).

### FHIR R4 (depends on FHIR resources)

| Route | Purpose |
|---|---|
| `GET /fhir/Encounter/{id}/$everything` | Encounter bundle |
| `GET /fhir/patient/{id}`, `GET /fhir/encounter` | Patient and encounter search |
| `GET /fhir/CoverageEligibilityResponse` | Eligibility by SEP |
| `GET /fhir/{Type}/{id}/_history[/{vid}]` | Resource history and versions |
| `GET /fhir/Provenance?target={Type}/{id}/_history/{vid}` | Version-pinned signature lookup (optional, `searchProvenanceByVersionTarget`) |
| `GET`, `POST /fhir/{Type}/{id}/provenance` | Provenance of a FHIR resource (`getResourceProvenance`, `ensureResourceProvenance`); FHIR-backed, response wrapped in the console envelope |
| `GET /imaging-study` | ImagingStudy bundle |

### Non-FHIR

| Route | Purpose |
|---|---|
| `GET /claims/{sep}/detail` | Claim detail, console model (optional, `getClaimDetailBySep`) |
| `GET /imaging-study/rendered`, `/imaging-study/dicom` | Image / DICOM blobs |
| `/imaging-study/dicom-web` | DICOMweb (WADO-RS) for the viewer |

Claim detail and provenance may come in **your own** response envelope: pass `unwrap` to `createIceClient` (default is the console `{ statusCode, message, data, paging }`). Every route, the exact FHIR resources and fields the viewer reads, and the claim fields it needs are in [`docs/guide/api-dependencies.md`](./docs/guide/api-dependencies.md).

```ts
type MyRes<T> = { ok: boolean; result: T };
const client = createIceClient<MyRes<ClaimDetail>, MyRes<ResourceProvenanceResult>>({
  request,
  unwrap: { claimDetail: (r) => r.result, provenance: (r) => r.result },
});
```

## Configuration

All configuration goes through `IceKitProvider`.

| Prop | Purpose |
|---|---|
| `client` | Your `IceClient` (required) |
| `theme` | `"light"` (default), `"dark"`, or `"inherit"` to use your own MUI theme |
| `labels`, `locale`, `currency` | Override UI text, number and date formatting |
| `cache` | Opt-in persistence (see [Caching and PHI](#caching-and-phi)) |
| `tte` | Bridge to your TTE signing cart (see [TTE signing cart](#tte-signing-cart)) |
| `tteMandatoryFacilityCodes` | Facility codes (`kode_rs`) where TTE counts as mandatory in the claim-confidence score. Default: none |
| `onConfidenceComputed` | Called with `(sep, { percentage, passed, total, status })` when confidence is computed, so the host can store it |
| `onNotify`, `renderLink` | Hook transient messages and link rendering into your app |

### Theming and tokens

The provider scopes the claims-console theme to the viewer subtree. Components read `theme.palette` and `--ice-*` CSS variables with MUI fallbacks, so they also work on any MUI theme.

```tsx
import { ThemeProvider } from '@mui/material/styles';
import { createIceTheme } from '@indonesia-casemix-center/ice-kit-ui';
import '@indonesia-casemix-center/ice-kit-ui/tokens.css'; // optional

<ThemeProvider theme={createIceTheme('dark')}>...</ThemeProvider>;
```

Token names mirror shadcn variables (`--ice-background`, `--ice-primary`, `--ice-border`, `--ice-radius`, ...) to ease the 1.0 migration.

### Labels and locale

Default UI text is Indonesian. Override any key:

```tsx
<IceKitProvider client={client} labels={{ 'common.close': 'Close' }} locale="en-US" currency="USD">
```

Keys are grouped by area (`viewer.*`, `emr.*`, `cost.*`, `claim.*`, `dicom.*`, `history.*`, `tte.*`, `common.*`); see `defaultLabels`. FHIR data (code-system displays) is rendered as received.

### Caching and PHI

Persistence is **off by default**. Encounter bundles and claim detail contain patient data. Enable only if your policy allows it:

```tsx
<IceKitProvider client={client} cache={{ encounterBundles: true }}>
```

Keys live under the `ice-kit:` prefix in `sessionStorage`; call `clearIceKitCache()` on logout. DICOM image caching (`cache.dicom`) uses `localStorage` and is also opt-in.

### DICOM

Install the optional Cornerstone peers. Configure auth for image requests when needed:

```ts
import { configureCornerstoneAuth } from '@indonesia-casemix-center/ice-kit-ui/dicom';
```

### TTE signing cart

The library does not sign anything. It can list and jump to resources through an adapter you supply:

```tsx
<IceKitProvider client={client} tte={{ enabled: true, items, isItemSelected, highlightItem, openCart }}>
```

Optional hooks: `onToggleResource` (shows per-resource add buttons), `syncEncounters`, `renderSignatureActions`, `renderItemActions`. Without an adapter every TTE feature is hidden.

### Custom renderers

```ts
import { registerResourceRenderer } from '@indonesia-casemix-center/ice-kit-ui';
registerResourceRenderer('MyResource', MyRenderer);
```

## Documentation

- Guide: [getting started](./docs/guide/getting-started.md), [connecting a backend](./docs/guide/backend.md), [reference](./docs/guide/reference.md), [troubleshooting](./docs/guide/troubleshooting.md)
- Working code: [`examples/snippets`](./examples/snippets) (type-checked in CI) and the runnable [`examples/demo`](./examples/demo)
- Release history: [CHANGELOG.md](./CHANGELOG.md)
- AI agents: start from [`llms.txt`](./llms.txt)

## Development

```bash
yarn install
yarn lint && yarn typecheck && yarn test && yarn scan && yarn build && yarn check:bundle
```

The demo app in `examples/demo` is not published. Releases are cut by pushing a `vX.Y.Z` tag on `main`; the release workflow builds, attaches the tarball and publishes the `-dist` tag.

## Contributing and security

Contributions are welcome; read [CONTRIBUTING.md](./CONTRIBUTING.md) first. This is a public repository for health-care software: **never commit patient data, real SEP or card numbers, or internal hostnames**. Report vulnerabilities as described in [SECURITY.md](./SECURITY.md), not in public issues.

## Roadmap

1.0 replaces MUI with shadcn + Tailwind. Project plan: [docs/PLAN.md](./docs/PLAN.md).

## License

[MIT](./LICENSE) © 2025 Adiet
