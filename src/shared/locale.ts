const DEFAULT_LOCALE = 'id-ID';

let activeLocale = DEFAULT_LOCALE;

/** Set by `IceKitProvider` from its `locale` prop. Pure helpers read it via `getActiveLocale()`. */
export function setActiveLocale(locale: string) {
  activeLocale = locale || DEFAULT_LOCALE;
}

export function getActiveLocale(): string {
  return activeLocale;
}
