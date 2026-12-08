import '@fontsource-variable/public-sans';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/700.css';

import { useState } from 'react';
import { createRoot } from 'react-dom/client';

import CssBaseline from '@mui/material/CssBaseline';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Box, Tab, Tabs, Stack, Button, Typography } from '@mui/material';

import {
  Tag,
  DateTime,
  createIceTheme,
  IceKitProvider,
  IntegratedViewer,
  registerResourceRenderer,
} from 'ice-kit-ui';

import { mockClient } from './mock-client';
import { FIXTURE_IDS, FIXTURE_SEP } from '../../../src/__fixtures__/ids';

import type { TteAdapter } from 'ice-kit-ui';

const queryClient = new QueryClient();
const themes = {
  'default MUI': createTheme(),
  'ice light': createIceTheme('light'),
  'ice dark': createIceTheme('dark'),
} as const;

// Example custom renderer for a resource type the library has no card for.
registerResourceRenderer('Basic', ({ resource }: any) => (
  <Typography variant="body2">Custom renderer for Basic/{resource?.id}</Typography>
));

function Primitives() {
  return (
    <Stack spacing={2} sx={{ p: 2 }} direction="row" flexWrap="wrap" useFlexGap>
      {(['filled', 'outlined', 'soft', 'inverted'] as const).map((variant) => (
        <Tag key={variant} variant={variant} color="primary">
          {variant}
        </Tag>
      ))}
      <DateTime date="2025-01-03T10:00:00+07:00" />
    </Stack>
  );
}

function App() {
  const [tab, setTab] = useState(0);
  const [themeName, setThemeName] = useState<keyof typeof themes>('ice light');
  const [cart, setCart] = useState<string[]>([]);
  const tte: TteAdapter = {
    enabled: true,
    items: cart.map((targetReference) => ({ targetReference, title: targetReference })),
    isItemSelected: (ref) => cart.includes(ref),
    onToggleResource: (resource: any, selected) => {
      const ref = `${resource.resourceType}/${resource.id}`;
      setCart((c) => (selected ? [...c, ref] : c.filter((x) => x !== ref)));
    },
    openCart: () => alert(`Host cart: ${cart.length} item(s)`),
  };

  return (
    <ThemeProvider theme={themes[themeName]}>
      <CssBaseline />
      <IceKitProvider client={mockClient} tte={tab === 2 ? tte : undefined}>
        <Box sx={{ p: 2 }}>
          <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
            {(Object.keys(themes) as (keyof typeof themes)[]).map((name) => (
              <Button
                key={name}
                size="small"
                variant={name === themeName ? 'contained' : 'outlined'}
                onClick={() => setThemeName(name)}
              >
                {name}
              </Button>
            ))}
          </Stack>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab label="Viewer" />
            <Tab label="Primitives" />
            <Tab label="TTE adapter" />
          </Tabs>
          {tab === 1 && <Primitives />}
          {tab !== 1 && (
            <IntegratedViewer
              key={tab}
              fetchKey={`${FIXTURE_SEP}-${tab}`}
              fetchStrategy={async () => ({
                ...(await mockClient.getClaimDetailBySep!(FIXTURE_SEP)).data,
                satusehat_encounter: [FIXTURE_IDS.encounter],
              })}
              breadcrumbConfig={{ heading: 'Synthetic claim', links: [] }}
            />
          )}
        </Box>
      </IceKitProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
);
