import { it, expect, describe, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { Tag } from './tag';
import { DateTime } from './date-time';

describe('ui primitives', () => {
  afterEach(cleanup);

  it('Tag renders its children for every variant', () => {
    (['filled', 'outlined', 'soft', 'inverted'] as const).forEach((variant) => {
      const { getByText, unmount } = render(<Tag variant={variant}>Label {variant}</Tag>);
      expect(getByText(`Label ${variant}`)).toBeTruthy();
      unmount();
    });
  });

  it('DateTime formats a valid date', () => {
    const { container } = render(<DateTime date="2025-01-03T10:00:00+07:00" format="YYYY" />);
    expect(container.textContent).toBe('2025');
  });

  it('DateTime renders nothing for an invalid date', () => {
    const { container } = render(<DateTime date="not-a-date" />);
    expect(container.textContent).toBe('');
  });
});
