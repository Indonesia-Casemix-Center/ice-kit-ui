# Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Build error: `Could not resolve "react-apexcharts"` or `"@cornerstonejs/..."` | Optional peers are still imported dynamically | Install all optional peers, see [getting-started](./getting-started.md) |
| `Cannot find module '.../dist/index.js'` after a git install | You installed the plain `vX.Y.Z` tag, which has no `dist/` | Use the `vX.Y.Z-dist` tag |
| Git install asks for a password or fails with 404 | The repository is private | Use SSH or a read token; set it in CI too |
| Error `IntegratedViewer needs fetchStrategy or encounterIds` | Neither prop was passed | Pass one of them |
| `ice-kit-ui: wrap your tree in <IceKitProvider client={...}>` | A component is rendered outside the provider | Wrap the tree |
| `No QueryClient set` | Missing `QueryClientProvider` | Wrap above `IceKitProvider` |
| Viewer refetches on every parent render | No `fetchKey`, or an unstable `client` | Pass `fetchKey`; create the client outside the component or memoise it |
| 401 on images but data loads | DICOM fetches bypass `request` | Pass `getAuthHeaders` / `withCredentials` to `createIceClient`; call `configureCornerstoneAuth` |
| `window is not defined` or hydration errors | Server-side render | Render on the client only, see [getting-started](./getting-started.md) |
| Text is Indonesian | Default locale | Set `labels`, `locale`, `currency` on the provider |
| Old patient data shows after logout | `cache.encounterBundles` was on | Call `clearIceKitCache()` on logout |
| History "load more" fails | Server `link.next` has an unexpected path | The client only rewrites `/fhir/{Type}/{id}/_history` and `/fhir-r4/v1/...`; implement `fetchFhirHistoryPage` yourself |
| Yarn 1 reports unmet peer dependencies | Yarn 1 never installs peers | Add them to your own `package.json` |
