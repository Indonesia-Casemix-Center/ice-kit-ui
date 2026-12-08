# Reference

All imports come from `@indonesia-casemix-center/ice-kit-ui` unless noted.

## `IceKitProvider`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `client` | `IceClient` | required | Data access |
| `labels` | `Partial<Record<string, string>>` | Indonesian | Keys such as `common.close`, `viewer.*`, `emr.*`, `cost.*`, `claim.*`, `dicom.*`, `history.*`, `tte.*`. See `defaultLabels` |
| `locale` | `string` | `id-ID` | Dates and numbers |
| `currency` | `string` | `IDR` | |
| `theme` | `'light' \| 'dark' \| 'inherit'` | `light` | Scopes the claims-console theme (`createIceTheme`) to the library subtree. `inherit` uses your own MUI theme |
| `cache` | `{ encounterBundles?: boolean; sessionStorage?: Storage }` | off | PHI in `sessionStorage` under `ice-kit:` keys. `clearIceKitCache()` clears it |
| `tte` | `TteAdapter` | none | Bridge to your signing cart; every TTE feature is hidden without it |
| `onNotify` | `(message, severity) => void` | none | Transient messages |
| `renderLink` | `({ href, children, className }) => ReactNode` | `<a>` | Plug in your router |

Hooks: `useIceKit()`, `useIceClient()`, `useLabels()`, `useTte()`.

## `IntegratedViewer`

| Prop | Type | Notes |
|---|---|---|
| `breadcrumbConfig` | `{ heading; links: { name; label?; href? }[]; backHref?; onBack? }` | Required |
| `fetchStrategy` | `() => Promise<ClaimDetail \| null>` | Claim mode |
| `encounterIds` | `string[]` | Encounter-only mode |
| `fetchKey` | `string` | Stable identity; avoids refetching on re-render |
| `onClaimLoaded` | `(claim \| null) => void` | |
| `hideClaimSection` | `boolean` | |
| `filterConfig` | `{ filterClinicalImpression?: boolean }` | |
| `fetchEncounterBundles` | `(ids) => Promise<{ bundles; failedIds: string[] }>` | Batch loader |
| `onLoadError` | `(error) => void` | Called before the generic error message |

## Other exports

| Export | Purpose |
|---|---|
| `ClaimViewer` | Claim summary card: `<ClaimViewer claimDetail={claim} onOpenRaw?={...} />` |
| `createIceClient`, `createFetchRequest`, `IceClientError` | Backend access |
| `createIceTheme(mode, overrides?)`, `iceTokens`, `iceVar(token, fallback)` | Theming |
| `registerResourceRenderer(resourceType, Component)` | Custom card per FHIR resource type; returns an unregister function |
| `Tag`, `DateTime`, `Icon`, `Popover` (`usePopover`), `ScrollArea`, `Breadcrumbs`, `CopyableChip`, `Chart` | UI primitives |
| `clearIceKitCache()` | Remove cached PHI |
| Types: `IceClient`, `IceRequest`, `FhirBundle`, `FhirResource`, `ClaimDetail`, `CommonResponse`, `ResourceProvenanceResult`, `TteAdapter`, `TteCartItem`, `ResourceRendererProps` | |

`@indonesia-casemix-center/ice-kit-ui/dicom`: `DicomViewer`, `initCornerstone`, `configureCornerstoneAuth`.
`@indonesia-casemix-center/ice-kit-ui/tokens.css`: CSS variables (`--ice-background`, `--ice-primary`, `--ice-border`, `--ice-radius`, ...).

## TTE adapter

Fields of `TteAdapter`: `enabled`, `items`, `isItemSelected`, `highlightItem`, `openCart`, `provenanceResetRevisions`, `onJumpToResource`, `onToggleResource`, `syncEncounters`, `renderItemActions`, `renderSignatureActions`. See [tte-adapter.tsx](../../examples/snippets/tte-adapter.tsx).

## Compatibility

React 19, MUI 7, TanStack Query 5, Node 20 or newer. ESM and CJS builds, TypeScript types for `moduleResolution` `bundler` and `node16`.
