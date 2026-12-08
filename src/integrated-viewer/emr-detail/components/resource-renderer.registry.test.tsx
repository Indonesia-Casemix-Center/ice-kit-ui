import { createElement } from 'react';
import { it, expect, describe } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

import { createTheme, ThemeProvider } from '@mui/material/styles';

import { ResourceRenderer, registerResourceRenderer } from './resource-renderer';

describe('ResourceRenderer custom renderer registry', () => {
  const theme = createTheme();

  it('renders registered custom renderer for SyntheticThing', () => {
    const unregister = registerResourceRenderer('SyntheticThing', () => (
      <span>custom-renderer-hit</span>
    ));

    const html = renderToStaticMarkup(
      createElement(
        ThemeProvider,
        { theme },
        createElement(ResourceRenderer, {
          resource: { resourceType: 'SyntheticThing', id: 'synth-1' },
          everything: [],
        })
      )
    );

    expect(html).toContain('custom-renderer-hit');

    // After unregistering, it should no longer render custom-renderer-hit
    unregister();

    const htmlAfter = renderToStaticMarkup(
      createElement(
        ThemeProvider,
        { theme },
        createElement(ResourceRenderer, {
          resource: { resourceType: 'SyntheticThing', id: 'synth-1' },
          everything: [],
        })
      )
    );

    expect(htmlAfter).not.toContain('custom-renderer-hit');
    expect(htmlAfter).toContain('SyntheticThing');
  });

  it('overrides built-in Condition renderer when registered for Condition', () => {
    const unregister = registerResourceRenderer('Condition', () => (
      <span>custom-condition-override</span>
    ));

    const html = renderToStaticMarkup(
      createElement(
        ThemeProvider,
        { theme },
        createElement(ResourceRenderer, {
          resource: {
            resourceType: 'Condition',
            id: 'cond-1',
            code: { text: 'Headache' },
          },
          everything: [],
        })
      )
    );

    expect(html).toContain('custom-condition-override');

    unregister();

    const htmlAfter = renderToStaticMarkup(
      createElement(
        ThemeProvider,
        { theme },
        createElement(ResourceRenderer, {
          resource: {
            resourceType: 'Condition',
            id: 'cond-1',
            code: { text: 'Headache' },
          },
          everything: [],
        })
      )
    );

    expect(htmlAfter).not.toContain('custom-condition-override');
    expect(htmlAfter).toContain('Headache');
  });
});
