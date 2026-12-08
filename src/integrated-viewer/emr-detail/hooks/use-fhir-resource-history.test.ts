import type { FhirHistoryBundle } from '~/provider/types';

import { it, expect, describe } from 'vitest';

import { rewriteFhirHistoryNextUrl } from '~/client/create-ice-client';

import {
  type FhirHistoryEntry,
  parseFhirHistoryBundle,
  mergeFhirHistoryEntries,
  getHistoryBundleNextUrl,
} from './use-fhir-resource-history';

const SAMPLE_COMP_ID = '00000000-0000-4000-8000-000000000008';
const VERSION_NEWEST = 'MTc4NDU5MTA1NjI3MTI5MDAwMA';
const VERSION_SIGNED = 'MTc2NTUyOTE5ODQ0NjY3NjAwMA';
const VERSION_THIRD = 'MTc2NTUyODk1OTM3NzQzODAwMA';
const VERSION_OLDEST = 'MTc2NTQyMjI1MDU5Njc4MDAwMA';

function makeEntry(
  versionId: string,
  lastUpdated: string,
  extras?: Partial<{ resourceType: string; id: string }>
): NonNullable<FhirHistoryBundle['entry']>[number] {
  return {
    resource: {
      resourceType: extras?.resourceType ?? 'Composition',
      id: extras?.id ?? SAMPLE_COMP_ID,
      meta: { versionId, lastUpdated },
    },
  };
}

describe('parseFhirHistoryBundle', () => {
  it('parses sample history into 4 entries sorted newest first', () => {
    const bundle: FhirHistoryBundle = {
      resourceType: 'Bundle',
      type: 'history',
      total: 4,
      entry: [
        makeEntry(VERSION_SIGNED, '2025-12-12T08:46:38.446676+00:00'),
        makeEntry(VERSION_NEWEST, '2026-07-20T23:44:16.271290+00:00'),
        makeEntry(VERSION_OLDEST, '2025-12-11T03:04:10.596780+00:00'),
        makeEntry(VERSION_THIRD, '2025-12-12T08:42:39.377438+00:00'),
      ],
    };

    const parsed = parseFhirHistoryBundle(bundle, {
      currentVersionId: VERSION_NEWEST,
    });

    expect(parsed).toHaveLength(4);
    expect(parsed.map((e: FhirHistoryEntry) => e.versionId)).toEqual([
      VERSION_NEWEST,
      VERSION_SIGNED,
      VERSION_THIRD,
      VERSION_OLDEST,
    ]);
    expect(parsed[0].isCurrent).toBe(true);
    expect(parsed[1].isCurrent).toBe(false);
  });

  it('skips entries missing versionId', () => {
    const bundle: FhirHistoryBundle = {
      resourceType: 'Bundle',
      type: 'history',
      entry: [
        makeEntry(VERSION_NEWEST, '2026-07-20T23:44:16Z'),
        {
          resource: {
            resourceType: 'Composition',
            id: SAMPLE_COMP_ID,
            meta: { lastUpdated: '2025-12-12T08:46:38Z' },
          },
        },
        {
          resource: {
            resourceType: 'Composition',
            id: SAMPLE_COMP_ID,
            meta: { versionId: VERSION_SIGNED },
          },
        },
      ],
    };

    const parsed = parseFhirHistoryBundle(bundle);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].versionId).toBe(VERSION_NEWEST);
  });

  it('deduplicates by versionId', () => {
    const bundle: FhirHistoryBundle = {
      resourceType: 'Bundle',
      type: 'history',
      entry: [
        makeEntry(VERSION_NEWEST, '2026-07-20T23:44:16Z'),
        makeEntry(VERSION_NEWEST, '2026-07-20T23:44:16Z'),
      ],
    };

    expect(parseFhirHistoryBundle(bundle)).toHaveLength(1);
  });

  it('returns empty array when entry list is missing', () => {
    const bundle: FhirHistoryBundle = {
      resourceType: 'Bundle',
      type: 'history',
    };

    expect(parseFhirHistoryBundle(bundle)).toEqual([]);
  });
});

describe('rewriteFhirHistoryNextUrl', () => {
  it('rewrites absolute fhir-r4 history next URLs', () => {
    const next = `https://fhir.example.test/fhir-r4/v1/Composition/${SAMPLE_COMP_ID}/_history?_count=2&page=2`;

    expect(rewriteFhirHistoryNextUrl(next)).toBe(
      `/fhir/Composition/${SAMPLE_COMP_ID}/_history?_count=2&page=2`
    );
  });

  it('rewrites relative /fhir history next URLs', () => {
    expect(rewriteFhirHistoryNextUrl(`/fhir/Patient/abc/_history?_page=2`)).toBe(
      '/fhir/Patient/abc/_history?_page=2'
    );
  });

  it('returns null for unrelated URLs', () => {
    expect(rewriteFhirHistoryNextUrl('https://example.com/other')).toBeNull();
    expect(rewriteFhirHistoryNextUrl('/Patient/abc')).toBeNull();
  });
});

describe('getHistoryBundleNextUrl', () => {
  it('returns next url when rewrite succeeds', () => {
    const bundle: FhirHistoryBundle = {
      resourceType: 'Bundle',
      type: 'history',
      link: [
        {
          relation: 'next',
          url: `https://api.example.com/fhir-r4/v1/Composition/${SAMPLE_COMP_ID}/_history?page=2`,
        },
      ],
    };

    expect(getHistoryBundleNextUrl(bundle)).toContain('_history');
  });

  it('returns undefined when next cannot be rewritten', () => {
    const bundle: FhirHistoryBundle = {
      resourceType: 'Bundle',
      type: 'history',
      link: [{ relation: 'next', url: 'https://example.com/not-history' }],
    };

    expect(getHistoryBundleNextUrl(bundle)).toBeUndefined();
  });
});

describe('mergeFhirHistoryEntries', () => {
  it('merges pages, dedupes, and sorts newest first', () => {
    const page1 = parseFhirHistoryBundle({
      resourceType: 'Bundle',
      type: 'history',
      entry: [
        makeEntry(VERSION_NEWEST, '2026-07-20T23:44:16Z'),
        makeEntry(VERSION_SIGNED, '2025-12-12T08:46:38Z'),
      ],
    });
    const page2 = parseFhirHistoryBundle({
      resourceType: 'Bundle',
      type: 'history',
      entry: [
        makeEntry(VERSION_SIGNED, '2025-12-12T08:46:38Z'),
        makeEntry(VERSION_OLDEST, '2025-12-11T03:04:10Z'),
      ],
    });

    const merged = mergeFhirHistoryEntries([page1, page2], {
      currentVersionId: VERSION_NEWEST,
    });

    expect(merged.map((e) => e.versionId)).toEqual([
      VERSION_NEWEST,
      VERSION_SIGNED,
      VERSION_OLDEST,
    ]);
    expect(merged[0].isCurrent).toBe(true);
    expect(merged[1].isCurrent).toBe(false);
  });
});
