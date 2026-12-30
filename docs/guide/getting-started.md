# Getting started

## 1. Install

Pick your package manager. Use the `-dist` tag: it carries the built `dist/`; the plain `vX.Y.Z` tag does not.

```bash
npm install github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.0-dist
yarn add github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.0-dist
bun add github:Indonesia-Casemix-Center/ice-kit-ui#v0.1.0-dist
```

While the repository is private, git needs credentials: an SSH key (`git+ssh://git@github.com/Indonesia-Casemix-Center/ice-kit-ui.git#v0.1.0-dist`) or a token with read access.

## 2. Install peer dependencies

Required: `react` and `react-dom` 19, `@mui/material` 7, `@emotion/react`, `@emotion/styled`, `@tanstack/react-query` 5.

```bash
npm install react react-dom @mui/material @emotion/react @emotion/styled @tanstack/react-query
```

npm and Bun install the required ones for you; yarn 1 does not.

"Optional" peers are `apexcharts`, `react-apexcharts` and the four `@cornerstonejs/*` packages (charts and the DICOM viewer). They are loaded with a dynamic `import()`, so **install them if you use a bundler** (Vite, webpack, Next.js, Bun) even when you never open a chart or a DICOM study. A bundler that cannot resolve them fails the build.

```bash
npm install apexcharts react-apexcharts @cornerstonejs/core @cornerstonejs/tools @cornerstonejs/dicom-image-loader @cornerstonejs/streaming-image-volume-loader
```

## 3. Render the viewer

Wrap the viewer in `QueryClientProvider` and `IceKitProvider`. Full files: [`encounters-only.tsx`](../../examples/snippets/encounters-only.tsx) and, for claim mode, [`basic-viewer.tsx`](../../examples/snippets/basic-viewer.tsx).

```tsx
const client = createIceClient({
  request: createFetchRequest({ baseUrl: '/api', headers: () => ({ Authorization: `Bearer ${token()}` }) }),
  baseUrl: '/api',
});

<QueryClientProvider client={queryClient}>
  <IceKitProvider client={client}>
    <IntegratedViewer
      encounterIds={encounterIds}
      breadcrumbConfig={{ heading: 'Encounter viewer', links: [] }}
    />
  </IceKitProvider>
</QueryClientProvider>
```

Two modes:

| Mode | You pass | Result |
|---|---|---|
| Encounter viewer (FHIR) | `encounterIds: string[]` | Encounter sections |
| Claim (optional) | `fetchStrategy` returning a `ClaimDetail` | Claim sections plus every encounter listed in `claim.satusehat_encounter` |

Always pass a stable `fetchKey` in claim mode (for example the SEP). Without it, a re-render of your page can refetch everything.

## 4. Next.js and other SSR frameworks

The components use browser APIs. Render them on the client:

- Next.js App Router: put the code in a file that starts with `'use client'`, or load it with `next/dynamic(() => import('./encounter-page'), { ssr: false })`.
- Create the `QueryClient` and the `IceClient` once per browser session, not on every render.

## 5. Make it look right

- By default `IceKitProvider` scopes the claims-console look (`theme="light"`); use `theme="dark"` or `theme="inherit"` (your own MUI theme).
- Load the fonts in your app for the exact look: `@fontsource-variable/public-sans` and `@fontsource/barlow` (400, 700). Without them the system font is used.
- Optional CSS variables: `import '@indonesia-casemix-center/ice-kit-ui/tokens.css'`.
- UI text is Indonesian by default. Override with `labels`, `locale`, `currency` on the provider ([snippet](../../examples/snippets/theme-and-labels.tsx)).

## 6. Try it without a backend

```bash
git clone <repo> && cd ice-kit-ui/examples/demo
yarn install && yarn dev   # http://localhost:5173, synthetic data
```

## Privacy defaults

Nothing is written to browser storage unless you opt in with `cache={{ encounterBundles: true }}`. Call `clearIceKitCache()` on logout if you do. Narrative HTML from FHIR (`text.div`) is sanitised with DOMPurify before rendering.
