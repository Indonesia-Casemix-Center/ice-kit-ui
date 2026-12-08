import type { IceClient } from '~/provider/types';
import type { ClaimDetail } from '~/shared/types/claim';

import { useRef, useState, useEffect, useCallback } from 'react';

import { cacheKeys, getSessionStorage } from '~/provider/cache';
import { useOptionalIceKit } from '~/provider/ice-kit-provider';

// Re-export ClaimDetail from centralized types
export type { ClaimDetail };

export type EncounterEverythingBundle = any;

export type FetchClaimStrategy = () => Promise<ClaimDetail | null>;

export type FetchEncounterBundles = (encounterIds: string[]) => Promise<{
  bundles: EncounterEverythingBundle[];
  failedIds: string[];
}>;

/** Opt-in persistence (provider `cache.encounterBundles`); keys live under the `ice-kit:` namespace. */
export const ENCOUNTER_VIEWER_CACHE_PREFIX = cacheKeys.encounters('');

type EncounterViewerCacheV1 = {
  v: 1;
  claimDetail: ClaimDetail;
  encounterEverythings: EncounterEverythingBundle[];
  error: string | null;
};

function getEncounterCacheStorageKey(fetchKey: string): string {
  return cacheKeys.encounters(fetchKey);
}

function readEncounterCache(
  storage: Storage | undefined,
  fetchKey: string
): EncounterViewerCacheV1 | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(getEncounterCacheStorageKey(fetchKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'v' in parsed &&
      (parsed as EncounterViewerCacheV1).v === 1 &&
      'claimDetail' in parsed &&
      'encounterEverythings' in parsed &&
      Array.isArray((parsed as EncounterViewerCacheV1).encounterEverythings)
    ) {
      return parsed as EncounterViewerCacheV1;
    }
  } catch {
    // ignore invalid cache
  }
  return null;
}

function writeEncounterCache(
  storage: Storage | undefined,
  fetchKey: string,
  payload: EncounterViewerCacheV1
): void {
  if (!storage) return;
  try {
    storage.setItem(getEncounterCacheStorageKey(fetchKey), JSON.stringify(payload));
  } catch {
    // quota / private mode
  }
}

export type UseEncounterDataOptions = {
  fetchStrategy: FetchClaimStrategy;
  /** Backend client. Defaults to the one from `IceKitProvider`. */
  client?: IceClient;
  /** Persist results in sessionStorage (PHI!). Defaults to provider `cache.encounterBundles` (false). */
  cache?: boolean;
  autoFetch?: boolean;
  /**
   * Stable id for this claim view (e.g. facility + SEP). When set:
   * - avoids refetch when the parent re-renders and passes a new `fetchStrategy` reference
   * - when caching is enabled, restores from sessionStorage on full page reload until `refetch()` runs
   */
  fetchKey?: string;
  /** Fired when claim detail is applied, including a sessionStorage restore that skips `fetchStrategy`. */
  onClaimLoaded?: (claim: ClaimDetail | null) => void;
  /** When set, loads all encounter bundles in one call and skips cross-encounter expansion. */
  fetchEncounterBundles?: FetchEncounterBundles;
  /** Called when the primary load throws (before the generic error message is set). */
  onLoadError?: (error: unknown) => void;
};

export function useEncounterData(options: UseEncounterDataOptions) {
  const { fetchStrategy, autoFetch = true, fetchKey } = options;

  const ice = useOptionalIceKit();
  const client = options.client ?? ice?.client;
  const cacheEnabled = options.cache ?? ice?.cache?.encounterBundles ?? false;
  const storage = cacheEnabled ? getSessionStorage(ice?.cache?.sessionStorage) : undefined;

  const clientRef = useRef(client);
  clientRef.current = client;

  const storageRef = useRef(storage);
  storageRef.current = storage;

  const [encounterEverythings, setEncounterEverythings] = useState<EncounterEverythingBundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claimDetail, setClaimDetail] = useState<ClaimDetail | null>(null);

  const fetchStrategyRef = useRef(fetchStrategy);
  fetchStrategyRef.current = fetchStrategy;

  const fetchKeyRef = useRef(fetchKey);
  fetchKeyRef.current = fetchKey;

  const onClaimLoadedRef = useRef(options.onClaimLoaded);
  onClaimLoadedRef.current = options.onClaimLoaded;

  const fetchEncounterBundlesRef = useRef(options.fetchEncounterBundles);
  fetchEncounterBundlesRef.current = options.fetchEncounterBundles;

  const onLoadErrorRef = useRef(options.onLoadError);
  onLoadErrorRef.current = options.onLoadError;

  const applyClaimDetail = useCallback((claim: ClaimDetail | null) => {
    setClaimDetail(claim);
    onClaimLoadedRef.current?.(claim);
  }, []);

  const fetchData = useCallback(
    async (fetchOptions?: { silent?: boolean }) => {
      const silent = fetchOptions?.silent ?? false;
      if (!silent) {
        setLoading(true);
      }

      try {
        setError(null);

        const iceClient = clientRef.current;
        if (!iceClient) {
          throw new Error('ice-kit-ui: provide `client` or wrap in <IceKitProvider>.');
        }

        const claim = await fetchStrategyRef.current();

        if (!claim) {
          setError('No claim data found');
          return;
        }

        applyClaimDetail(claim);

        if (!claim.satusehat_encounter || claim.satusehat_encounter.length === 0) {
          const message = 'No encounter IDs found for this claim';
          setError(message);
          setEncounterEverythings([]);
          const key = fetchKeyRef.current;
          if (key) {
            writeEncounterCache(storageRef.current, key, {
              v: 1,
              claimDetail: claim,
              encounterEverythings: [],
              error: message,
            });
          }
          return;
        }

        const batchFetch = fetchEncounterBundlesRef.current;
        if (batchFetch) {
          const { bundles, failedIds } = await batchFetch(claim.satusehat_encounter);
          setEncounterEverythings(bundles);

          let partialError: string | null = null;
          if (failedIds.length > 0) {
            partialError = `Failed to load ${failedIds.length} of ${claim.satusehat_encounter.length} encounters: ${failedIds.join(', ')}`;
            setError(partialError);
          }

          const key = fetchKeyRef.current;
          if (key) {
            writeEncounterCache(storageRef.current, key, {
              v: 1,
              claimDetail: claim,
              encounterEverythings: bundles,
              error: partialError,
            });
          }
          return;
        }

        const encounterEverythingPromises = claim.satusehat_encounter.map((encounterId: string) =>
          iceClient.getEncounterEverything(encounterId)
        );
        const results = await Promise.allSettled(encounterEverythingPromises);

        const successfulEncounterEverythings: EncounterEverythingBundle[] = [];
        const failedEncounters: string[] = [];

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            successfulEncounterEverythings.push(result.value as EncounterEverythingBundle);
            const failedIndex = failedEncounters.indexOf(claim.satusehat_encounter[index]);
            if (failedIndex > -1) {
              failedEncounters.splice(failedIndex, 1);
            }
          } else {
            failedEncounters.push(claim.satusehat_encounter[index]);
            console.error(
              `Failed to fetch encounter ${claim.satusehat_encounter[index]}:`,
              (result as PromiseRejectedResult).reason
            );
          }
        });

        // Extract the organization/facility ID (serviceProvider reference) from loaded encounters
        let targetOrgRef: string | null = null;
        for (const bundle of successfulEncounterEverythings) {
          const encounterEntry = bundle.entry?.find(
            (e: any) => e.resource?.resourceType === 'Encounter'
          );
          if (encounterEntry?.resource?.serviceProvider?.reference) {
            targetOrgRef = encounterEntry.resource.serviceProvider.reference;
            break;
          }
        }

        if (targetOrgRef && claim.satusehat_patient) {
          try {
            const patientEncountersBundle = await iceClient.searchEncountersBySubject(
              claim.satusehat_patient
            );
            const allEncounters =
              patientEncountersBundle.entry
                ?.map((e: any) => e.resource)
                ?.filter(
                  (res: any) =>
                    res?.resourceType === 'Encounter' &&
                    res?.serviceProvider?.reference === targetOrgRef
                ) || [];

            // Sort encounters by period.start descending (most recent first)
            allEncounters.sort((a: any, b: any) => {
              const startA = a?.period?.start ? new Date(a.period.start).getTime() : 0;
              const startB = b?.period?.start ? new Date(b.period.start).getTime() : 0;
              return startB - startA;
            });

            // Limit to top 10 most recent encounters
            const recentEncounters = allEncounters.slice(0, 10);
            const crossEncounterIds = recentEncounters
              .map((enc: any) => enc.id)
              .filter((id: string | undefined): id is string => !!id);

            // Find encounter IDs not already fetched
            const newEncounterIds = crossEncounterIds.filter(
              (id: string) => !claim.satusehat_encounter.includes(id)
            );

            if (newEncounterIds.length > 0) {
              const newEncounterPromises = newEncounterIds.map((id: string) =>
                iceClient.getEncounterEverything(id)
              );
              const newResults = await Promise.allSettled(newEncounterPromises);
              newResults.forEach((result) => {
                if (result.status === 'fulfilled') {
                  successfulEncounterEverythings.push(result.value as EncounterEverythingBundle);
                }
              });
            }
          } catch (crossError) {
            console.error('Failed to fetch cross encounters:', crossError);
          }
        }

        setEncounterEverythings(successfulEncounterEverythings);

        let partialError: string | null = null;
        if (failedEncounters.length > 0) {
          partialError = `Failed to load ${failedEncounters.length} out of ${claim.satusehat_encounter.length} encounters`;
          setError(partialError);
        }

        const key = fetchKeyRef.current;
        if (key) {
          writeEncounterCache(storageRef.current, key, {
            v: 1,
            claimDetail: claim,
            encounterEverythings: successfulEncounterEverythings,
            error: partialError,
          });
        }
      } catch (fetchError) {
        console.error('Error fetching encounter data:', fetchError);
        onLoadErrorRef.current?.(fetchError);
        setError('Failed to fetch encounter data');
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [applyClaimDetail]
  );

  useEffect(() => {
    if (!autoFetch) {
      return;
    }

    if (fetchKey) {
      const cached = readEncounterCache(storageRef.current, fetchKey);
      if (cached) {
        applyClaimDetail(cached.claimDetail);
        setEncounterEverythings(cached.encounterEverythings);
        setError(cached.error);
        setLoading(false);
        return;
      }
    }

    applyClaimDetail(null);
    setEncounterEverythings([]);
    setError(null);
    setLoading(true);
    void fetchData();
  }, [applyClaimDetail, autoFetch, fetchKey, fetchData]);

  return {
    encounterEverythings,
    claimDetail,
    loading,
    error,
    refetch: fetchData,
  };
}
