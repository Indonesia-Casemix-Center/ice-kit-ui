import { it, expect, describe } from 'vitest';

import {
  mergeProvenanceSources,
  resolveProvenanceState,
  shouldFetchProvenanceFromApi,
  fetchResolvedProvenanceState,
} from './provenance-resolution';

const composition = {
  resourceType: 'Composition',
  id: 'comp-1',
  status: 'final',
  subject: { reference: 'Patient/P03647103112' },
};

describe('shouldFetchProvenanceFromApi', () => {
  it('returns true when bundle has no provenance', () => {
    expect(shouldFetchProvenanceFromApi([])).toBe(true);
  });

  it('returns true when bundle provenance is unsigned', () => {
    expect(
      shouldFetchProvenanceFromApi([
        {
          id: 'prov-1',
          target: [{ reference: 'Composition/comp-1' }],
        },
      ])
    ).toBe(true);
  });

  it('returns false when bundle provenance is signed', () => {
    expect(
      shouldFetchProvenanceFromApi([
        {
          id: 'prov-1',
          target: [{ reference: 'Composition/comp-1' }],
          signature: [{ data: 'signed' }],
        },
      ])
    ).toBe(false);
  });
});

describe('mergeProvenanceSources', () => {
  it('prefers signed bundle provenance over api', () => {
    const bundle = [{ id: 'bundle-prov', signature: [{ data: 'signed' }] }];
    const api = [{ id: 'api-prov', signature: [{ data: 'signed' }] }];

    const merged = mergeProvenanceSources(bundle, api);
    expect(merged).toEqual(bundle);
  });

  it('uses api provenance when bundle is unsigned', () => {
    const bundle = [{ id: 'bundle-prov' }];
    const api = [{ id: 'api-prov', signature: [{ data: 'signed' }] }];

    expect(mergeProvenanceSources(bundle, api)).toEqual(api);
  });

  it('sorts api provenance so signed is first when bundle is unsigned', () => {
    const bundle: unknown[] = [];
    const api = [
      {
        id: 'unsigned-newer',
        recorded: '2026-07-21T10:01:50+07:00',
        meta: { lastUpdated: '2026-07-21T03:07:15.918062+00:00' },
        signature: [],
      },
      {
        id: 'signed-older',
        recorded: '2026-06-24T02:01:18.000Z',
        meta: { lastUpdated: '2026-07-20T23:09:57.668261+00:00' },
        signature: [{ data: 'signed-jws' }],
      },
    ];

    const merged = mergeProvenanceSources(bundle, api);
    expect(merged[0]).toMatchObject({ id: 'signed-older' });
  });
});

describe('resolveProvenanceState', () => {
  it('marks resource as signed when provenance has signature data', () => {
    const bundle = {
      entry: [
        {
          resource: {
            resourceType: 'Provenance',
            id: 'prov-1',
            target: [{ reference: 'Composition/comp-1' }],
            signature: [{ data: 'signed', who: { display: 'Dr. Test' } }],
          },
        },
      ],
    };

    const state = resolveProvenanceState(
      [
        {
          id: 'prov-1',
          target: [{ reference: 'Composition/comp-1' }],
          signature: [{ data: 'signed', who: { display: 'Dr. Test' } }],
        },
      ],
      composition,
      bundle
    );

    expect(state).toMatchObject({
      signed: true,
      contentChanged: false,
      provenanceId: 'prov-1',
      signerDisplay: 'Dr. Test',
    });
  });

  it('marks contentChanged when signed version differs from resource version', () => {
    const staleComposition = {
      ...composition,
      meta: { versionId: 'current-v2' },
    };

    const state = resolveProvenanceState(
      [
        {
          id: 'prov-1',
          target: [{ reference: 'Composition/comp-1/_history/signed-v1' }],
          signature: [{ data: 'signed' }],
        },
      ],
      staleComposition,
      { entry: [] }
    );

    expect(state).toMatchObject({
      signed: true,
      contentChanged: true,
      provenanceId: 'prov-1',
    });
  });

  it('shows author or requester when resource has no provenance', () => {
    const authoredComposition = {
      ...composition,
      author: [{ display: 'Dr. Author' }],
    };

    const state = resolveProvenanceState([], authoredComposition, { entry: [] });

    expect(state).toMatchObject({
      signed: false,
      provenanceId: null,
      signerDisplay: 'Dr. Author',
    });
  });

  it('uses unsigned provenance when stale signed also exists', () => {
    const state = resolveProvenanceState(
      [
        {
          id: 'unsigned-newer',
          recorded: '2026-07-21T10:01:50+07:00',
          meta: { lastUpdated: '2026-07-21T03:07:15.918062+00:00' },
          target: [{ reference: 'Composition/comp-1' }],
          signature: [],
        },
        {
          id: 'signed-older',
          recorded: '2026-06-24T02:01:18.000Z',
          meta: { lastUpdated: '2026-07-20T23:09:57.668261+00:00' },
          target: [{ reference: 'Composition/comp-1/_history/signed-v1' }],
          signature: [{ data: 'signed', who: { display: 'Dr. Signed' } }],
        },
      ],
      composition,
      { entry: [] }
    );

    expect(state).toMatchObject({
      signed: false,
      provenanceId: 'unsigned-newer',
    });
  });
});

describe('fetchResolvedProvenanceState', () => {
  it('skips api fetch and returns unsigned state when bundle is unsigned', async () => {
    const bundle = {
      entry: [
        {
          resource: {
            resourceType: 'Provenance',
            id: 'prov-bundle',
            target: [{ reference: 'Composition/comp-1' }],
          },
        },
      ],
    };

    const state = await fetchResolvedProvenanceState('Composition', 'comp-1', composition, bundle);
    expect(state).toMatchObject({
      signed: false,
      provenanceId: 'prov-bundle',
    });
  });

  it('skips api fetch when bundle provenance is already signed', async () => {
    const bundle = {
      entry: [
        {
          resource: {
            resourceType: 'Provenance',
            id: 'prov-bundle',
            target: [{ reference: 'Composition/comp-1' }],
            signature: [{ data: 'signed' }],
          },
        },
      ],
    };

    const state = await fetchResolvedProvenanceState('Composition', 'comp-1', composition, bundle);
    expect(state).toMatchObject({
      signed: true,
      provenanceId: 'prov-bundle',
    });
  });
});
