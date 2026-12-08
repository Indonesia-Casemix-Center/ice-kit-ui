import { it, expect, describe } from 'vitest';

import { KEMKES_TERMINOLOGY_SYSTEM } from '~/shared/constants/terminology';

import {
  isSignableTteResource,
  collectSignableTteResources,
  getDisplayedTteTargetResources,
} from './tte-signable-resources';

describe('isSignableTteResource', () => {
  it('accepts final Composition', () => {
    expect(isSignableTteResource({ resourceType: 'Composition', status: 'final' })).toBe(true);
  });

  it('rejects draft Composition', () => {
    expect(isSignableTteResource({ resourceType: 'Composition', status: 'preliminary' })).toBe(
      false
    );
  });

  it('rejects entered-in-error Composition', () => {
    expect(isSignableTteResource({ resourceType: 'Composition', status: 'entered-in-error' })).toBe(
      false
    );
  });

  it('accepts active ServiceRequest', () => {
    expect(isSignableTteResource({ resourceType: 'ServiceRequest', status: 'active' })).toBe(true);
  });

  it('accepts current DocumentReference', () => {
    expect(isSignableTteResource({ resourceType: 'DocumentReference', status: 'current' })).toBe(
      true
    );
  });

  it('rejects unsupported resource types', () => {
    expect(isSignableTteResource({ resourceType: 'Patient', status: 'active' })).toBe(false);
  });
});

describe('getDisplayedTteTargetResources', () => {
  it('includes compositions and page-visible service requests only', () => {
    const bundle = {
      entry: [
        {
          resource: {
            resourceType: 'Encounter',
            id: 'enc-1',
            class: { code: 'IMP' },
          },
        },
        {
          resource: {
            resourceType: 'Composition',
            id: 'comp-1',
            status: 'final',
          },
        },
        {
          resource: {
            resourceType: 'ServiceRequest',
            id: 'spri-1',
            status: 'active',
            code: {
              coding: [{ system: KEMKES_TERMINOLOGY_SYSTEM, code: 'spri' }],
            },
          },
        },
        {
          resource: {
            resourceType: 'ServiceRequest',
            id: 'kontrol-1',
            status: 'active',
            code: { coding: [{ code: '185389009' }] },
          },
        },
        {
          resource: {
            resourceType: 'ServiceRequest',
            id: 'lab-1',
            status: 'active',
            code: { text: 'Lab order' },
          },
        },
        {
          resource: {
            resourceType: 'DiagnosticReport',
            id: 'dr-1',
            status: 'final',
          },
        },
        {
          resource: {
            resourceType: 'DocumentReference',
            id: 'doc-1',
            status: 'current',
          },
        },
      ],
    };

    const targets = getDisplayedTteTargetResources(bundle);

    expect(targets.map((resource) => `${resource.resourceType}/${resource.id}`)).toEqual([
      'Composition/comp-1',
      'ServiceRequest/spri-1',
      'ServiceRequest/kontrol-1',
    ]);
  });

  it('includes E-Resep DocumentReference in displayed TTE target resources', () => {
    const bundle = {
      entry: [
        {
          resource: {
            resourceType: 'DocumentReference',
            id: 'doc-presc-1',
            status: 'current',
            type: {
              coding: [
                {
                  system: 'http://loinc.org',
                  code: '57833-6',
                  display: 'Prescription for medication',
                },
              ],
            },
          },
        },
      ],
    };

    const targets = getDisplayedTteTargetResources(bundle);
    expect(targets.map((r) => `${r.resourceType}/${r.id}`)).toEqual([
      'DocumentReference/doc-presc-1',
    ]);
  });

  it('omits SPRI when encounter is not inpatient or emergency', () => {
    const bundle = {
      entry: [
        {
          resource: {
            resourceType: 'Encounter',
            id: 'enc-1',
            class: { code: 'AMB' },
          },
        },
        {
          resource: {
            resourceType: 'ServiceRequest',
            id: 'spri-1',
            status: 'active',
            code: {
              coding: [{ system: KEMKES_TERMINOLOGY_SYSTEM, code: 'spri' }],
            },
          },
        },
      ],
    };

    const targets = getDisplayedTteTargetResources(bundle);

    expect(targets).toHaveLength(0);
  });
});

describe('collectSignableTteResources', () => {
  it('collects only displayed signable resources with provenance state from bundle', () => {
    const bundle = {
      entry: [
        {
          resource: {
            resourceType: 'Encounter',
            id: 'enc-1',
            class: { code: 'IMP' },
          },
        },
        {
          resource: {
            resourceType: 'Composition',
            id: 'comp-1',
            status: 'final',
            title: 'Resume Medis',
            date: '2025-06-10T08:30:00+07:00',
            author: [{ display: 'Dr. Composer' }],
          },
        },
        {
          resource: {
            resourceType: 'ServiceRequest',
            id: 'spri-1',
            status: 'active',
            authoredOn: '2025-06-09T14:00:00+07:00',
            requester: { display: 'Dr. Requester' },
            code: {
              coding: [{ system: KEMKES_TERMINOLOGY_SYSTEM, code: 'spri' }],
            },
          },
        },
        {
          resource: {
            resourceType: 'Composition',
            id: 'comp-draft',
            status: 'preliminary',
            title: 'Draft',
          },
        },
        {
          resource: {
            resourceType: 'DiagnosticReport',
            id: 'dr-1',
            status: 'final',
          },
        },
        {
          resource: {
            resourceType: 'Provenance',
            id: 'prov-1',
            target: [{ reference: 'Composition/comp-1' }],
            signature: [{ data: 'signed', who: { display: 'Dr. Signer' } }],
          },
        },
      ],
    };

    const items = collectSignableTteResources(bundle, 'enc-1');

    expect(items).toHaveLength(2);
    expect(items.find((item) => item.targetReference === 'Composition/comp-1')).toMatchObject({
      signed: true,
      provenanceId: 'prov-1',
      encounterId: 'enc-1',
      resourceDate: '2025-06-10T08:30:00+07:00',
      signerDisplay: 'Dr. Signer',
    });
    expect(items.find((item) => item.targetReference === 'ServiceRequest/spri-1')).toMatchObject({
      signed: false,
      provenanceId: null,
      encounterId: 'enc-1',
      documentTitle: 'Surat Perintah Rawat Inap',
      resourceDate: '2025-06-09T14:00:00+07:00',
      signerDisplay: 'Dr. Requester',
    });
  });
});
