import type { IceClient } from '~/provider/types';

import { it, vi, expect, describe, afterEach } from 'vitest';
import { render, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ThemeProvider } from '@mui/material/styles';

import { createIceTheme } from '~/tokens/create-ice-theme';
import { IceKitProvider } from '~/provider/ice-kit-provider';
import { bundleMinimal } from '~/__fixtures__/bundle-minimal';
import { claimDetailFixture } from '~/__fixtures__/claim-detail';

import { IntegratedViewer } from './integrated-viewer';

const client = {
  getEncounterEverything: vi.fn(),
  searchEncountersBySubject: vi.fn(),
} as unknown as IceClient;

describe('IntegratedViewer smoke', () => {
  afterEach(cleanup);

  it('loads a synthetic claim + bundle, shows the breadcrumb heading and does not call onLoadError', async () => {
    const onLoadError = vi.fn();
    const onClaimLoaded = vi.fn();
    const fetchStrategy = vi.fn().mockResolvedValue(claimDetailFixture);
    const fetchEncounterBundles = vi
      .fn()
      .mockResolvedValue({ bundles: [bundleMinimal], failedIds: [] });

    const { findByText } = render(
      <QueryClientProvider client={new QueryClient()}>
        <ThemeProvider theme={createIceTheme('light')}>
          <IceKitProvider client={client}>
            <IntegratedViewer
              fetchStrategy={fetchStrategy}
              fetchEncounterBundles={fetchEncounterBundles}
              onLoadError={onLoadError}
              onClaimLoaded={onClaimLoaded}
              breadcrumbConfig={{ heading: 'Synthetic heading', links: [] }}
            />
          </IceKitProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(await findByText('Synthetic heading')).toBeTruthy();
    await waitFor(() => expect(fetchStrategy).toHaveBeenCalled());
    await waitFor(() => expect(onClaimLoaded).toHaveBeenCalledWith(claimDetailFixture));
    expect(onLoadError).not.toHaveBeenCalled();
  });
});

describe('IntegratedViewer claim-less', () => {
  afterEach(cleanup);

  it('renders from encounterIds + bundles only, without a claim', async () => {
    const onLoadError = vi.fn();
    const fetchEncounterBundles = vi
      .fn()
      .mockResolvedValue({ bundles: [bundleMinimal], failedIds: [] });

    const { findByText } = render(
      <QueryClientProvider client={new QueryClient()}>
        <ThemeProvider theme={createIceTheme('light')}>
          <IceKitProvider client={client}>
            <IntegratedViewer
              encounterIds={['enc-1']}
              fetchEncounterBundles={fetchEncounterBundles}
              onLoadError={onLoadError}
              breadcrumbConfig={{ heading: 'Claim-less heading', links: [] }}
            />
          </IceKitProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );

    expect(await findByText('Claim-less heading')).toBeTruthy();
    await waitFor(() => expect(fetchEncounterBundles).toHaveBeenCalledWith(['enc-1']));
    expect(onLoadError).not.toHaveBeenCalled();
  });
});
