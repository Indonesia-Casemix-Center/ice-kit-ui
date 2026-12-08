import type { ReactNode } from 'react';

import { it, expect, describe } from 'vitest';
import { renderHook } from '@testing-library/react';

import { useLabels, IceKitProvider } from './ice-kit-provider';

import type { IceClient } from './types';

const dummyClient = {} as IceClient;

describe('useLabels', () => {
  it('without provider returns default label', () => {
    const { result } = renderHook(() => useLabels());
    expect(result.current('common.close')).toBe('Tutup');
  });

  it('inside IceKitProvider returns overridden label', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <IceKitProvider client={dummyClient} labels={{ 'common.close': 'Close' }}>
        {children}
      </IceKitProvider>
    );
    const { result } = renderHook(() => useLabels(), { wrapper });
    expect(result.current('common.close')).toBe('Close');
  });

  it('handles unknown key: with fallback returns fallback, without returns key', () => {
    const { result } = renderHook(() => useLabels());
    expect(result.current('unknown.key', 'Fallback Text')).toBe('Fallback Text');
    expect(result.current('unknown.key')).toBe('unknown.key');
  });
});
