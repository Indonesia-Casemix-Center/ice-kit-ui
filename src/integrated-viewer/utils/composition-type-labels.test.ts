import { it, expect, describe } from 'vitest';

import { KEMKES_TERMINOLOGY_SYSTEM } from '~/shared/constants/terminology';

import { getDocumentDate, getDocumentTitle } from './composition-type-labels';

describe('getDocumentDate', () => {
  it('returns composition date', () => {
    expect(
      getDocumentDate({
        resourceType: 'Composition',
        date: '2025-06-10T08:30:00+07:00',
      })
    ).toBe('2025-06-10T08:30:00+07:00');
  });

  it('returns service request authoredOn', () => {
    expect(
      getDocumentDate({
        resourceType: 'ServiceRequest',
        authoredOn: '2025-06-09T14:00:00+07:00',
      })
    ).toBe('2025-06-09T14:00:00+07:00');
  });

  it('returns diagnostic report issued date', () => {
    expect(
      getDocumentDate({
        resourceType: 'DiagnosticReport',
        issued: '2025-06-08T10:15:00+07:00',
      })
    ).toBe('2025-06-08T10:15:00+07:00');
  });

  it('returns undefined for unsupported resource types', () => {
    expect(getDocumentDate({ resourceType: 'Patient' })).toBeUndefined();
  });
});

describe('getDocumentTitle', () => {
  it('returns Surat Rencana Kontrol for follow-up visit ServiceRequest', () => {
    const resource = {
      resourceType: 'ServiceRequest',
      id: '00000000-0000-4000-8000-000000000006',
      code: {
        coding: [{ code: '185389009', display: 'Follow-up visit' }],
        text: 'Rencana kontrol ke Poli Anak pada 2025-06-10',
      },
    };

    expect(getDocumentTitle(resource)).toBe('Surat Rencana Kontrol');
  });

  it('returns Surat Perintah Rawat Inap for Kemkes SPRI ServiceRequest', () => {
    const resource = {
      resourceType: 'ServiceRequest',
      code: {
        coding: [{ system: KEMKES_TERMINOLOGY_SYSTEM, code: 'spri' }],
      },
    };

    expect(getDocumentTitle(resource)).toBe('Surat Perintah Rawat Inap');
  });

  it('falls back to code text for other ServiceRequest types', () => {
    const resource = {
      resourceType: 'ServiceRequest',
      code: { text: 'Lab order' },
    };

    expect(getDocumentTitle(resource)).toBe('Lab order');
  });

  it('returns E-Resep for prescription DocumentReference', () => {
    const resource = {
      resourceType: 'DocumentReference',
      type: {
        coding: [
          { code: '57833-6', display: 'Prescription for medication', system: 'http://loinc.org' },
        ],
      },
    };

    expect(getDocumentTitle(resource)).toBe('E-Resep');
  });
});
