# ice-kit-ui demo

Not published. Runs the library from source against an in-memory `IceClient` built from `src/__fixtures__` (synthetic data only, no network).

```bash
cd examples/demo
yarn install
yarn dev      # http://localhost:5173
yarn build
```

Tabs: Viewer, Primitives, TTE adapter (a host-owned cart). Buttons switch between the default MUI theme, `createIceTheme('light')` and `createIceTheme('dark')`.
