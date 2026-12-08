import type { ReactNode } from 'react';

import { it, expect, describe } from 'vitest';
import { renderHook } from '@testing-library/react';

import { getActiveLocale } from '~/shared/locale';

import { useIceKit, useIceClient, IceKitProvider, useOptionalIceKit } from './ice-kit-provider';

import type { IceClient } from './types';

const client = { baseUrl: 'https://fhir.example.test' } as unknown as IceClient;

describe('IceKitProvider', () => {
  it('useIceKit throws a helpful error outside the provider', () => {
    expect(() => renderHook(() => useIceKit())).toThrow(/IceKitProvider/);
  });

  it('useOptionalIceKit returns null outside the provider', () => {
    const { result } = renderHook(() => useOptionalIceKit());
    expect(result.current).toBeNull();
  });

  it('exposes the client and defaults (id-ID, IDR)', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <IceKitProvider client={client}>{children}</IceKitProvider>
    );
    const { result } = renderHook(() => ({ kit: useIceKit(), client: useIceClient() }), {
      wrapper,
    });
    expect(result.current.client).toBe(client);
    expect(result.current.kit.locale).toBe('id-ID');
    expect(result.current.kit.currency).toBe('IDR');
  });

  it('applies the locale to module-level helpers', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <IceKitProvider client={client} locale="en-US" currency="USD">
        {children}
      </IceKitProvider>
    );
    renderHook(() => useIceKit(), { wrapper });
    expect(getActiveLocale()).toBe('en-US');
  });
});
