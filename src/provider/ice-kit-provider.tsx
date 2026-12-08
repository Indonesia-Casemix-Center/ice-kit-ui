import type { ReactNode } from 'react';

import { useMemo, useEffect, useContext, createContext } from 'react';

import { ThemeProvider } from '@mui/material/styles';
import ScopedCssBaseline from '@mui/material/ScopedCssBaseline';

import { setActiveLocale } from '~/shared/locale';
import { createIceTheme } from '~/tokens/create-ice-theme';
import { setFormatNumberLocale } from '~/shared/format-number';

import { defaultLabels } from './labels';

import type { IceKitConfig } from './types';

// ----------------------------------------------------------------------

type IceKitContextValue = Required<Pick<IceKitConfig, 'locale' | 'currency'>> &
  Omit<IceKitConfig, 'labels' | 'locale' | 'currency'> & { labels: Record<string, string> };

const IceKitContext = createContext<IceKitContextValue | null>(null);

export type IceKitProviderProps = IceKitConfig & { children: ReactNode };

export function IceKitProvider({
  children,
  labels,
  locale = 'id-ID',
  currency = 'IDR',
  theme = 'light',
  ...rest
}: IceKitProviderProps) {
  useEffect(() => {
    setActiveLocale(locale);
    setFormatNumberLocale({ code: locale, currency });
  }, [locale, currency]);

  const value = useMemo<IceKitContextValue>(
    () => ({
      ...rest,
      locale,
      currency,
      labels: { ...defaultLabels, ...(labels as Record<string, string>) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      rest.client,
      rest.cache,
      rest.onNotify,
      rest.renderLink,
      rest.tteMandatoryFacilityCodes,
      rest.onConfidenceComputed,
      labels,
      locale,
      currency,
    ]
  );
  const iceTheme = useMemo(() => (theme === 'inherit' ? null : createIceTheme(theme)), [theme]);
  const content = <IceKitContext.Provider value={value}>{children}</IceKitContext.Provider>;
  return iceTheme ? (
    <ThemeProvider theme={iceTheme}>
      <ScopedCssBaseline sx={{ backgroundColor: 'transparent' }}>{content}</ScopedCssBaseline>
    </ThemeProvider>
  ) : (
    content
  );
}

export function useIceKit(): IceKitContextValue {
  const ctx = useContext(IceKitContext);
  if (!ctx) {
    throw new Error('ice-kit-ui: wrap your tree in <IceKitProvider client={...}>.');
  }
  return ctx;
}

export function useOptionalIceKit(): IceKitContextValue | null {
  return useContext(IceKitContext);
}

export function useIceClient() {
  return useIceKit().client;
}

/** Look up a label; falls back to the key's default or the key itself. */
export function useLabels() {
  const ctx = useOptionalIceKit();
  const labels = ctx?.labels ?? defaultLabels;
  return (key: string, fallback?: string) => labels[key] ?? fallback ?? key;
}
