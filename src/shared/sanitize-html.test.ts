// @vitest-environment jsdom
import { it, expect, describe } from 'vitest';

import { sanitizeHtml } from './sanitize-html';

describe('sanitizeHtml', () => {
  it('removes scripts and event handlers but keeps safe markup', () => {
    const out = sanitizeHtml(
      '<p onclick="x()">Hi <b>there</b></p><img src=x onerror="x()"><script>x()</script>'
    );
    expect(out).toContain('<b>there</b>');
    expect(out).not.toMatch(/onclick|onerror|<script/i);
  });

  it('removes javascript: links', () => {
    expect(sanitizeHtml('<a href="javascript:x()">go</a>')).not.toMatch(/javascript:/i);
  });

  it('returns empty string for empty input', () => {
    expect(sanitizeHtml(undefined)).toBe('');
    expect(sanitizeHtml('')).toBe('');
  });
});
