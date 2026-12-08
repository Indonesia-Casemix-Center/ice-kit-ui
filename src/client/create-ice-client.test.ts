import { it, vi, expect, describe } from 'vitest';

import { createIceClient, rewriteFhirHistoryNextUrl } from './create-ice-client';

const makeRequest = (data: unknown = {}) => vi.fn(async () => ({ data }));

describe('createIceClient', () => {
  it('requests the encounter $everything endpoint', async () => {
    const request = makeRequest({ resourceType: 'Bundle' });
    const client = createIceClient({ request: request as any });
    await expect(client.getEncounterEverything('enc-1')).resolves.toEqual({
      resourceType: 'Bundle',
    });
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: '/fhir/Encounter/enc-1/$everything' })
    );
  });

  it('prefixes the subject with Patient/ when searching encounters', async () => {
    const request = makeRequest();
    const client = createIceClient({ request: request as any });
    await client.searchEncountersBySubject('p-1');
    await client.searchEncountersBySubject('Patient/p-2');
    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ params: { subject: 'Patient/p-1' } })
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ params: { subject: 'Patient/p-2' } })
    );
  });

  it('passes the abort signal to the DICOM download', async () => {
    const request = makeRequest(new Blob());
    const client = createIceClient({ request: request as any });
    const { signal } = new AbortController();
    await client.getImagingStudyDicom({ studyUid: 'a', seriesUid: 'b', instanceUid: 'c' }, signal);
    expect(request).toHaveBeenCalledWith(expect.objectContaining({ signal }));
  });

  it('unwraps imaging study entries', async () => {
    const request = makeRequest({ entry: [{ resource: { id: 'a' } }, { id: 'b' }] });
    const client = createIceClient({ request: request as any });
    await expect(
      client.getImagingStudiesByIdentifier({ system: 's', value: 'v' })
    ).resolves.toEqual([{ id: 'a' }, { id: 'b' }]);
  });

  it('posts provenance ensure with optional params only when set', async () => {
    const request = makeRequest();
    const client = createIceClient({ request: request as any });
    await client.ensureResourceProvenance('Composition', 'c1');
    await client.ensureResourceProvenance('Composition', 'c1', undefined, 'Patient/1', 'prov-1');
    expect(request).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        method: 'POST',
        url: '/fhir/Composition/c1/provenance',
        params: undefined,
      })
    );
    expect(request).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ params: { subject: 'Patient/1', parentProvenanceId: 'prov-1' } })
    );
  });

  describe('envelope unwrapping', () => {
    const claim = { sep: 'S1', satusehat_encounter: ['e1'] } as any;
    const prov = { provenance: [], currentVersionId: 'v1' } as any;

    it('unwraps the console envelope by default', async () => {
      const client = createIceClient({
        request: makeRequest({ statusCode: 200, message: 'ok', data: claim }) as any,
      });
      await expect(client.getClaimDetailBySep!('S1')).resolves.toEqual(claim);
    });

    it('returns null when the envelope has no data', async () => {
      const client = createIceClient({ request: makeRequest({ statusCode: 200 }) as any });
      await expect(client.getResourceProvenance('Composition', 'c1')).resolves.toBeNull();
    });

    it('uses a user-supplied unwrap for their own envelope', async () => {
      type Mine<T> = { ok: boolean; result: T };
      const request = vi.fn(async (c: { url: string }) => ({
        data: { ok: true, result: c.url.includes('/claims/') ? claim : prov },
      }));
      const client = createIceClient<Mine<any>, Mine<any>>({
        request: request as any,
        unwrap: { claimDetail: (r) => r.result, provenance: (r) => r.result },
      });
      await expect(client.getResourceProvenance('Composition', 'c1')).resolves.toEqual(prov);
      await expect(client.ensureResourceProvenance('Composition', 'c1')).resolves.toEqual(prov);
      await expect(client.getClaimDetailBySep!('S1')).resolves.toEqual(claim);
    });

    it('never unwraps raw FHIR responses', async () => {
      const bundle = { resourceType: 'Bundle', data: 'keep' };
      const client = createIceClient({ request: makeRequest(bundle) as any });
      await expect(client.getEncounterEverything('e1')).resolves.toEqual(bundle);
    });
  });

  it('exposes the DICOM web root under baseUrl', () => {
    const client = createIceClient({ request: makeRequest() as any, baseUrl: '/api' });
    expect(client.dicomWebRoot).toBe('/api/imaging-study/dicom-web');
  });
});

describe('rewriteFhirHistoryNextUrl', () => {
  it('maps upstream history links to the console path', () => {
    expect(
      rewriteFhirHistoryNextUrl(
        'https://fhir.example.test/fhir-r4/v1/Composition/abc/_history?_page=2'
      )
    ).toBe('/fhir/Composition/abc/_history?_page=2');
  });

  it('returns null for unrelated URLs', () => {
    expect(rewriteFhirHistoryNextUrl('https://fhir.example.test/other')).toBeNull();
  });
});
