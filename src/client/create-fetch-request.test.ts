import { it, vi, expect, describe, afterEach } from 'vitest';

import { IceClientError } from '~/provider/types';

import { createFetchRequest } from './create-fetch-request';

const reply = (body: string | null, init: ResponseInit = {}) =>
  vi.fn(async (..._args: unknown[]) => new Response(body, init));

afterEach(() => vi.unstubAllGlobals());

describe('createFetchRequest', () => {
  it('builds the url with baseUrl and params, skipping null values', async () => {
    const fetchMock = reply('{"ok":true}', { status: 200 });
    vi.stubGlobal('fetch', fetchMock);
    const request = createFetchRequest({ baseUrl: '/api' });
    const res = await request({ url: '/x?a=1', params: { b: 2, c: undefined, d: null } });
    expect(res.data).toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][0]).toBe('/api/x?a=1&b=2');
  });

  it('throws IceClientError with status and server message on HTTP errors', async () => {
    vi.stubGlobal('fetch', reply('{"message":"nope"}', { status: 404 }));
    const err = await createFetchRequest()({ url: '/x' }).catch((e) => e);
    expect(err).toBeInstanceOf(IceClientError);
    expect(err).toMatchObject({ status: 404, message: 'nope' });
  });

  it('marks aborted requests', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw Object.assign(new Error('aborted'), { name: 'AbortError' });
      })
    );
    const err = await createFetchRequest()({ url: '/x' }).catch((e) => e);
    expect(err).toBeInstanceOf(IceClientError);
    expect(err.aborted).toBe(true);
  });

  it('returns undefined data for an empty 204 reply', async () => {
    vi.stubGlobal('fetch', reply(null, { status: 204 }));
    await expect(createFetchRequest()({ url: '/x', method: 'POST', data: {} })).resolves.toEqual({
      data: undefined,
    });
  });

  it('wraps invalid JSON in IceClientError', async () => {
    vi.stubGlobal('fetch', reply('<html>', { status: 200 }));
    await expect(createFetchRequest()({ url: '/x' })).rejects.toBeInstanceOf(IceClientError);
  });
});
