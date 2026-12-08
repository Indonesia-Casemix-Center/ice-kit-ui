import type { FhirHistoryBundle } from '~/provider/types';

import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';

import { useIceClient } from '~/provider/ice-kit-provider';
import { rewriteFhirHistoryNextUrl } from '~/client/create-ice-client';

export type { FhirHistoryBundle };

export type FhirHistoryEntry = {
  versionId: string;
  lastUpdated: string;
  resource: unknown;
  isCurrent: boolean;
};

const STALE_TIME_MS = 5 * 60 * 1000;

type ParseFhirHistoryOptions = {
  currentVersionId?: string | null;
};

export function parseFhirHistoryBundle(
  bundle: FhirHistoryBundle,
  options?: ParseFhirHistoryOptions
): FhirHistoryEntry[] {
  const entries = bundle.entry ?? [];
  const seen = new Set<string>();
  const parsed: FhirHistoryEntry[] = [];

  for (const entry of entries) {
    const resource = entry.resource;
    const versionId = resource?.meta?.versionId;
    const lastUpdated = resource?.meta?.lastUpdated;

    if (!resource || !versionId || !lastUpdated) {
      continue;
    }

    if (seen.has(versionId)) {
      continue;
    }

    seen.add(versionId);
    parsed.push({
      versionId,
      lastUpdated,
      resource,
      isCurrent: options?.currentVersionId === versionId,
    });
  }

  parsed.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

  return parsed;
}

/** Merge multiple history page parses with dedupe by versionId (newest lastUpdated wins). */
export function mergeFhirHistoryEntries(
  pages: FhirHistoryEntry[][],
  options?: ParseFhirHistoryOptions
): FhirHistoryEntry[] {
  const byVersion = new Map<string, FhirHistoryEntry>();

  for (const page of pages) {
    for (const entry of page) {
      byVersion.set(entry.versionId, entry);
    }
  }

  const merged = [...byVersion.values()];
  merged.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

  return merged.map((entry) => ({
    ...entry,
    isCurrent: options?.currentVersionId === entry.versionId,
  }));
}

export function getHistoryBundleNextUrl(bundle: FhirHistoryBundle): string | undefined {
  const next = bundle.link?.find((link) => link.relation === 'next');
  if (!next?.url) {
    return undefined;
  }

  if (!rewriteFhirHistoryNextUrl(next.url)) {
    console.warn(
      '[useFhirResourceHistory] Bundle link "next" could not be rewritten for console proxy:',
      next.url
    );
    return undefined;
  }

  return next.url;
}

type UseFhirResourceHistoryOptions = {
  enabled?: boolean;
  currentVersionId?: string | null;
};

export function useFhirResourceHistory(
  resourceType: string | null,
  resourceId: string | null,
  options?: UseFhirResourceHistoryOptions
) {
  const client = useIceClient();
  const enabled = (options?.enabled ?? true) && Boolean(resourceType && resourceId);

  const query = useInfiniteQuery({
    queryKey: ['fhir-resource-history', resourceType, resourceId],
    queryFn: async ({ pageParam, signal }) => {
      if (pageParam) {
        return client.fetchFhirHistoryPage(pageParam, signal);
      }
      return client.getFhirResourceHistory(resourceType!, resourceId!, signal);
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => getHistoryBundleNextUrl(lastPage),
    enabled,
    staleTime: STALE_TIME_MS,
  });

  const entries = useMemo(() => {
    if (!query.data?.pages?.length) {
      return [];
    }

    const pages = query.data.pages.map((page) =>
      parseFhirHistoryBundle(page, {
        currentVersionId: options?.currentVersionId,
      })
    );

    return mergeFhirHistoryEntries(pages, {
      currentVersionId: options?.currentVersionId,
    });
  }, [query.data, options?.currentVersionId]);

  const total = query.data?.pages?.[0]?.total;

  return {
    entries,
    total,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: Boolean(query.hasNextPage),
    fetchNextPage: query.fetchNextPage,
    error: query.error,
    refetch: query.refetch,
  };
}
