import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { it, vi, expect, describe, beforeEach } from 'vitest';

vi.mock('~/ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/ui')>();
  return {
    ...actual,
    usePopover: () => ({
      open: true,
      anchorEl: {},
      onOpen: vi.fn(),
      onClose: vi.fn(),
    }),
    Popover: ({ children }: { children: ReactNode }) =>
      createElement('div', { 'data-testid': 'popover' }, children),
  };
});

vi.mock('~/integrated-viewer/contexts/fhir-simulation-mode-context', () => ({
  useOptionalFhirSimulationMode: vi.fn(),
}));

vi.mock('~/integrated-viewer/contexts/view-json-context', () => ({
  useViewJsonContext: () => ({ onOpenRaw: vi.fn() }),
}));

vi.mock('../../../contexts/integrated-viewer-context', () => ({
  useOptionalEncounterEverythingContext: () => ({
    resourceHistoryPanel: { openHistory: vi.fn() },
  }),
}));

import { useOptionalFhirSimulationMode } from '~/integrated-viewer/contexts/fhir-simulation-mode-context';

import { ResourceActionsMenu } from './resource-actions-menu';

describe('ResourceActionsMenu simulation gate', () => {
  beforeEach(() => {
    vi.mocked(useOptionalFhirSimulationMode).mockReset();
  });

  it('omits View History in simulation mode', () => {
    vi.mocked(useOptionalFhirSimulationMode).mockReturnValue(true);

    const html = renderToStaticMarkup(
      createElement(ResourceActionsMenu, {
        payload: { resourceType: 'Observation', id: 'obs-1' },
      })
    );

    expect(html).toContain('View JSON');
    expect(html).not.toContain('View History');
  });

  it('includes View History outside simulation mode', () => {
    vi.mocked(useOptionalFhirSimulationMode).mockReturnValue(false);

    const html = renderToStaticMarkup(
      createElement(ResourceActionsMenu, {
        payload: { resourceType: 'Observation', id: 'obs-1' },
      })
    );

    expect(html).toContain('View History');
  });
});
