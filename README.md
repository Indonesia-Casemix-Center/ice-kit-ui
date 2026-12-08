# ice-kit-ui

Reusable React components for viewing Indonesian casemix claims and FHIR encounters: EMR detail, cost detail, DICOM imaging, and provenance / TTE signature history. Extracted from the claims console front end.

> Status: pre-release (`0.x`). The API can still change between minor versions. Built on MUI 7; a shadcn + Tailwind version is planned for 1.0.

## Install

The package is distributed from GitHub. Pick one:

```bash
# 1. Release tag that carries a built dist (recommended)
yarn add github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.0-dist
npm install github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.0-dist
bun add github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.0-dist

# 2. Tarball attached to the GitHub Release
yarn add https://github.com/Indonesia-Casemix-Center/ice-kit-ui/releases/download/v0.1.0/indonesia-casemix-center-ice-kit-ui-0.1.0.tgz
```

The plain `#v0.1.0` tag has no `dist/` (it is gitignored on `main`); use the `-dist` tag or the tarball.

### Peer dependencies

Required: `react`, `react-dom` (19), `@mui/material` (7), `@emotion/react`, `@emotion/styled`, `@tanstack/react-query` (5).

Optional: `apexcharts` + `react-apexcharts` (charts), and `@cornerstonejs/core`, `@cornerstonejs/tools`, `@cornerstonejs/dicom-image-loader`, `@cornerstonejs/streaming-image-volume-loader` (DICOM viewer). The main bundle never imports Cornerstone statically; it is loaded lazily when a DICOM viewer opens. "Optional" means optional at runtime: the charts and the DICOM viewer load these packages with a dynamic `import()`, and bundlers (Vite, webpack, Bun) fail to resolve a missing package even when that code never runs. If you bundle your app, install all of them. npm and Bun install the required peers automatically but never the optional ones; yarn 1 installs none.

## Documentation

Guide: [getting started](./docs/guide/getting-started.md), [connecting a backend](./docs/guide/backend.md), [reference](./docs/guide/reference.md), [troubleshooting](./docs/guide/troubleshooting.md). Working code: [`examples/snippets`](./examples/snippets) (type-checked in CI) and the runnable [`examples/demo`](./examples/demo). AI agents: start from [`llms.txt`](./llms.txt).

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
          fetchStrategy={async () => (await client.getClaimDetailBySep!(sep)).data}
          breadcrumbConfig={{ heading: 'Claim detail', links: [] }}
        />
      </IceKitProvider>
    </QueryClientProvider>
  );
}
```

With axios, pass your instance as `request` (it only needs `({ method, url, params, data, signal }) => Promise<{ data }>`).

### Without claim data

To view encounters only (no `/claims/{sep}/detail`), pass `encounterIds` instead of `fetchStrategy`. The claim sections are hidden and bundles come from `client.getEncounterEverything` (or your `fetchEncounterBundles`):

```tsx
<IntegratedViewer encounterIds={ids} breadcrumbConfig={{ heading: 'Encounter Viewer', links: [] }} />
```

## Backend contract

`createIceClient` calls these routes relative to your `request` base URL. If your backend differs, implement the `IceClient` interface yourself instead.

| Route | Purpose |
|---|---|
| `GET /fhir/Encounter/{id}/$everything` | Encounter bundle |
| `GET /claims/{sep}/detail` | Claim detail (optional, `getClaimDetailBySep`) |
| `GET /fhir/patient/{id}`, `GET /fhir/encounter` | Patient and encounter search |
| `GET /fhir/CoverageEligibilityResponse` | Eligibility by SEP |
| `GET /fhir/{Type}/{id}/_history[/{vid}]` | Resource history and versions |
| `GET /fhir/{Type}/{id}/provenance` | Provenance / signature status |
| `GET /imaging-study`, `/imaging-study/rendered`, `/imaging-study/dicom`, `/imaging-study/dicom-web` | Imaging |

## Theming and tokens

`IceKitProvider` applies the claims-console theme to the viewer (`theme="light" | "dark"`, or `"inherit"` to use your own MUI theme, which still works). Load `@fontsource-variable/public-sans` and `@fontsource/barlow` for the exact typography. Components read `theme.palette` and `--ice-*` CSS variables with MUI fallbacks.

```tsx
import { ThemeProvider } from '@mui/material/styles';
import { createIceTheme } from '@indonesia-casemix-center/ice-kit-ui';
import '@indonesia-casemix-center/ice-kit-ui/tokens.css'; // optional

<ThemeProvider theme={createIceTheme('dark')}>...</ThemeProvider>;
```

Token names mirror shadcn variables (`--ice-background`, `--ice-primary`, `--ice-border`, `--ice-radius`, ...) to ease the 1.0 migration.

## Labels and locale

Default UI text is Indonesian. Override any key through the provider:

```tsx
<IceKitProvider client={client} labels={{ 'common.close': 'Close' }} locale="en-US" currency="USD">
```

Keys are grouped by area (`viewer.*`, `emr.*`, `cost.*`, `claim.*`, `dicom.*`, `history.*`, `tte.*`, `common.*`); see `defaultLabels`. FHIR data (code-system displays) is rendered as received.

## Caching and PHI

Persistence is **off by default**. Encounter bundles and claim detail contain patient data. Enable only if your policy allows it:

```tsx
<IceKitProvider client={client} cache={{ encounterBundles: true }}>
```

Keys live under the `ice-kit:` prefix in `sessionStorage`; call `clearIceKitCache()` on logout. DICOM image caching (`cache.dicom`) uses `localStorage` and is also opt-in.

## DICOM

Install the optional Cornerstone peers. Configure auth for image requests when needed:

```ts
import { configureCornerstoneAuth } from '@indonesia-casemix-center/ice-kit-ui/dicom';
```

## TTE signing cart

The library does not sign anything. It can list and jump to resources through an adapter you supply:

```tsx
<IceKitProvider client={client} tte={{ enabled: true, items, isItemSelected, highlightItem, openCart }}>
```

Optional hooks: `onToggleResource` (shows per-resource add buttons), `syncEncounters`, `renderSignatureActions`, `renderItemActions`. Without an adapter every TTE feature is hidden.

## Extending renderers

```ts
import { registerResourceRenderer } from '@indonesia-casemix-center/ice-kit-ui';
registerResourceRenderer('MyResource', MyRenderer);
```

## Development

```bash
yarn install
yarn lint && yarn typecheck && yarn test && yarn scan && yarn build && yarn check:bundle
```

A demo app lives in `examples/demo` (not published). See [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).

## Roadmap

1.0 replaces MUI with shadcn + Tailwind. Project plan: [docs/PLAN.md](./docs/PLAN.md).

## License

MIT, see [LICENSE](./LICENSE).

## Organization

Indonesia Casemix Center
