import { copyFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'tsup';

// esbuild resolves the `~/*` alias from tsconfig `paths` when bundling.
export default defineConfig({
  entry: { index: 'src/index.ts', dicom: 'src/dicom/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  metafile: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    '@mui/material',
    '@emotion/react',
    '@emotion/styled',
    '@tanstack/react-query',
    /^@cornerstonejs\//,
    'react-apexcharts',
    'apexcharts',
  ],
  onSuccess: async () => {
    mkdirSync('dist', { recursive: true });
    copyFileSync('src/tokens/tokens.css', 'dist/tokens.css');
  },
});
