/** Storage namespace for everything the library may persist (opt-in; contains PHI). */
export const CACHE_PREFIX = 'ice-kit:';

export const cacheKeys = {
  encounters: (fetchKey: string) => `${CACHE_PREFIX}encounters:${fetchKey}`,
} as const;

function safe(getStorage: () => Storage | undefined): Storage | undefined {
  try {
    return getStorage();
  } catch {
    return undefined;
  }
}

export function getSessionStorage(override?: Storage) {
  return (
    override ?? safe(() => (typeof window !== 'undefined' ? window.sessionStorage : undefined))
  );
}

export function getLocalStorage() {
  return safe(() => (typeof window !== 'undefined' ? window.localStorage : undefined));
}

/** Remove everything the library cached. Call on logout. */
export function clearIceKitCache(storages: Storage[] = []) {
  const targets = [getSessionStorage(), getLocalStorage(), ...storages].filter(
    Boolean
  ) as Storage[];
  targets.forEach((storage) => {
    Object.keys(storage)
      .filter((k) => k.startsWith(CACHE_PREFIX))
      .forEach((k) => storage.removeItem(k));
  });
}
