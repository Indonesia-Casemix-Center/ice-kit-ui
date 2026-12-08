import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The demo consumes the library from source so edits show up immediately.
const lib = resolve(__dirname, '../../src');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^~\/(.*)$/, replacement: `${lib}/$1` },
      { find: 'ice-kit-ui', replacement: `${lib}/index.ts` },
    ],
    dedupe: ['react', 'react-dom', '@mui/material', '@emotion/react', '@emotion/styled', '@tanstack/react-query'],
  },
  // Cornerstone's decode workers need ES output (code-splitting).
  worker: { format: 'es' },
  server: { fs: { allow: [resolve(__dirname, '../..')] } },
});
