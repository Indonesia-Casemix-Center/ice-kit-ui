import type { ReactNode } from 'react';
import type { IceClient, TteAdapter } from '~/provider/types';

import { it, vi, expect, describe } from 'vitest';
import { renderHook } from '@testing-library/react';

import { IceKitProvider } from '~/provider/ice-kit-provider';

import { useTte } from './use-tte';

const client = {} as IceClient;
const wrap =
  (tte?: TteAdapter) =>
  ({ children }: { children: ReactNode }) => (
    <IceKitProvider client={client} tte={tte}>
      {children}
    </IceKitProvider>
  );

describe('useTte', () => {
  it('is a safe no-op without a provider', () => {
    const { result } = renderHook(() => useTte());
    expect(result.current.enabled).toBe(false);
    expect(result.current.items).toEqual([]);
    expect(result.current.isItemSelected('Composition/x')).toBe(false);
    expect(result.current.canToggle).toBe(false);
    expect(() => result.current.openCart()).not.toThrow();
  });

  it('is disabled when the provider has no adapter', () => {
    const { result } = renderHook(() => useTte(), { wrapper: wrap() });
    expect(result.current.enabled).toBe(false);
    expect(result.current.adapter).toBeUndefined();
  });

  it('delegates to the host adapter', () => {
    const openCart = vi.fn();
    const highlightItem = vi.fn();
    const adapter: TteAdapter = {
      enabled: true,
      items: [{ targetReference: 'Composition/00000000-0000-4000-8000-000000000105' }],
      isItemSelected: (ref) => ref.startsWith('Composition/'),
      highlightItem,
      openCart,
      onToggleResource: vi.fn(),
    };
    const { result } = renderHook(() => useTte(), { wrapper: wrap(adapter) });

    expect(result.current.enabled).toBe(true);
    expect(result.current.items).toHaveLength(1);
    expect(result.current.isItemSelected('Composition/a')).toBe(true);
    expect(result.current.isItemSelected('Observation/a')).toBe(false);
    expect(result.current.canToggle).toBe(true);

    result.current.openCart();
    result.current.highlightItem('Composition/a');
    expect(openCart).toHaveBeenCalledTimes(1);
    expect(highlightItem).toHaveBeenCalledWith('Composition/a');
  });
});
