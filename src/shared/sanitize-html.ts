import DOMPurify from 'dompurify';

// ----------------------------------------------------------------------

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Clean untrusted HTML (FHIR narrative `text.div`) before it is injected into the page.
 * Without a DOM (SSR) the text is escaped instead, so nothing can run.
 */
export function sanitizeHtml(html: string | undefined | null): string {
  if (!html) return '';
  if (!DOMPurify.isSupported) return escapeHtml(html);
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}
