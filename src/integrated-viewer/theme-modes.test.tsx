import type { IceClient } from '~/provider/types';

import { render, cleanup } from '@testing-library/react';
import { it, vi, expect, describe, afterEach } from 'vitest';

import { createTheme, ThemeProvider } from '@mui/material/styles';

import { createIceTheme } from '~/tokens/create-ice-theme';
import { IceKitProvider } from '~/provider/ice-kit-provider';

import { ResourceRenderer } from './emr-detail/components/resource-renderer';

const mockClient: IceClient = {
  getEncounterEverything: vi.fn(),
  searchEncountersBySubject: vi.fn(),
} as unknown as IceClient;

const syntheticObservation = {
  resourceType: 'Observation',
  id: 'obs-1',
  status: 'final',
  code: { text: 'Synthetic heart rate' },
  valueQuantity: { value: 72, unit: '/min' },
};

describe('Theme compatibility across modes (M03.3)', () => {
  afterEach(() => {
    cleanup();
  });

  const themeCases = [
    { name: 'default MUI theme', theme: createTheme() },
    { name: 'MUI theme with CSS variables', theme: createTheme({ cssVariables: true }) },
    { name: 'Ice theme light', theme: createIceTheme('light') },
    { name: 'Ice theme dark', theme: createIceTheme('dark') },
  ];

  it.each(themeCases)('renders ResourceRenderer under $name without errors', ({ theme }) => {
    const { container } = render(
      <IceKitProvider client={mockClient}>
        <ThemeProvider theme={theme}>
          <ResourceRenderer resource={syntheticObservation} everything={[]} />
        </ThemeProvider>
      </IceKitProvider>
    );

    expect(container.textContent).toContain('Synthetic heart rate');

    const styleTags = Array.from(document.querySelectorAll('style'));
    const combinedStyles = styleTags.map((s) => s.textContent || '').join('\n');
    if (combinedStyles.length > 0) {
      expect(combinedStyles).not.toContain('background.neutral');
      expect(combinedStyles).not.toContain('NaN');
    }
  });
});
