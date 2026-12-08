import type { IceRequest } from '~/provider/types';

import { IceClientError } from '~/provider/types';

// ----------------------------------------------------------------------

export type CreateFetchRequestOptions = {
  baseUrl?: string;
  headers?: () => Record<string, string>;
  credentials?: RequestCredentials;
  /** Pull the error text out of YOUR error body. Default: `body.message`. */
  parseError?: (body: unknown) => string | undefined;
};

/** `fetch`-based IceRequest, for projects that do not use axios. */
export function createFetchRequest({
  baseUrl = '',
  headers,
  credentials = 'include',
  parseError = (body) => (body as { message?: string } | null)?.message,
}: CreateFetchRequestOptions = {}): IceRequest {
  return async <T>(config: Parameters<IceRequest>[0]) => {
    const url = new URL(`${baseUrl}${config.url}`, 'http://placeholder.local');
    Object.entries(config.params ?? {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
    const target = `${baseUrl}${config.url.split('?')[0]}${url.search}`;

    let res: Response;
    try {
      res = await fetch(target, {
        method: config.method ?? 'GET',
        credentials,
        signal: config.signal,
        headers: {
          ...(config.data !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(headers?.() ?? {}),
        },
        body: config.data !== undefined ? JSON.stringify(config.data) : undefined,
      });
    } catch (err) {
      const aborted = (err as Error)?.name === 'AbortError';
      throw new IceClientError((err as Error)?.message ?? 'Network error', { aborted });
    }

    if (!res.ok) {
      let message = res.statusText;
      try {
        const body = await res.json();
        message = parseError(body) ?? message;
      } catch {
        // non-JSON error body
      }
      throw new IceClientError(message, { status: res.status });
    }

    if (config.responseType === 'blob') return { data: (await res.blob()) as T };

    // 204 / empty bodies (e.g. POST without a payload back) are not an error.
    const text = await res.text();
    if (!text) return { data: undefined as T };
    try {
      return { data: JSON.parse(text) as T };
    } catch {
      throw new IceClientError('Invalid JSON in response', { status: res.status });
    }
  };
}
