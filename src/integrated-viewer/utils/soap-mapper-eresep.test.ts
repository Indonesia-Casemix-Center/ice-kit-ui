import { it, expect, describe } from 'vitest';

import {
  categorizeResource,
  groupResourcesBySOAP,
  isPrescriptionDocumentReference,
} from './soap-mapper';

describe('isPrescriptionDocumentReference', () => {
  it('identifies DocumentReference with LOINC 57833-6 as prescription', () => {
    const docRef = {
      resourceType: 'DocumentReference',
      id: '00000000-0000-4000-8000-000000000002',
      status: 'current',
      type: {
        coding: [
          {
            code: '57833-6',
            display: 'Prescription for medication',
            system: 'http://loinc.org',
          },
        ],
      },
    };

    expect(isPrescriptionDocumentReference(docRef)).toBe(true);
  });

  it('identifies DocumentReference with LOINC 18776-5 and prescription identifier as prescription', () => {
    const docRef = {
      resourceType: 'DocumentReference',
      id: 'test-doc-2',
      status: 'current',
      category: [
        {
          coding: [
            {
              code: '18776-5',
              display: 'Plan of care note',
              system: 'http://loinc.org',
            },
          ],
        },
      ],
      identifier: [
        {
          system: 'http://sys-ids.kemkes.go.id/prescription/100000001',
          value: '02-IK1260819-65258-presc001',
        },
      ],
      description: 'Instruksi Obat DIAH MAHMUDA',
    };

    expect(isPrescriptionDocumentReference(docRef)).toBe(true);
  });

  it('rejects non-prescription DocumentReference', () => {
    const docRef = {
      resourceType: 'DocumentReference',
      id: 'general-doc',
      type: {
        coding: [
          {
            code: '11506-3',
            display: 'Provider-unspecified progress note',
          },
        ],
      },
    };

    expect(isPrescriptionDocumentReference(docRef)).toBe(false);
  });

  it('rejects non-DocumentReference resources', () => {
    expect(isPrescriptionDocumentReference({ resourceType: 'MedicationRequest' })).toBe(false);
    expect(isPrescriptionDocumentReference(null)).toBe(false);
  });
});

describe('categorizeResource for DocumentReference E-Resep', () => {
  it('categorizes prescription DocumentReference into P -> Medication (Prescription)', () => {
    const docRef = {
      resourceType: 'DocumentReference',
      id: '00000000-0000-4000-8000-000000000002',
      status: 'current',
      type: {
        coding: [
          {
            code: '57833-6',
            display: 'Prescription for medication',
            system: 'http://loinc.org',
          },
        ],
      },
    };

    const categorized = categorizeResource(docRef);
    expect(categorized).toEqual({
      section: 'P',
      subsection: 'Medication (Prescription)',
      resource: docRef,
      order: 0,
      reason:
        'DocumentReference resource - prescription for medication belongs to Plan section under Medication (Prescription)',
    });
  });
});

describe('groupResourcesBySOAP entered-in-error', () => {
  it('omits Condition with verificationStatus entered-in-error and leaves the input array unchanged', () => {
    const bad = {
      resourceType: 'Condition',
      id: 'cond-bad',
      verificationStatus: { coding: [{ code: 'entered-in-error' }] },
      code: { coding: [{ code: 'J06.9', display: 'URI' }] },
    };
    const ok = {
      resourceType: 'Condition',
      id: 'cond-ok',
      verificationStatus: { coding: [{ code: 'confirmed' }] },
      code: { coding: [{ code: 'I10', display: 'Hypertension' }] },
      category: [{ coding: [{ code: 'encounter-diagnosis' }] }],
    };
    const resources = [bad, ok];
    const snapshot = structuredClone(resources);

    const result = groupResourcesBySOAP(resources);

    const soapFlat = Object.values(result.grouped)
      .flatMap((section) => Object.values(section))
      .flat();
    expect(soapFlat.some((r: any) => r.id === 'cond-bad')).toBe(false);
    expect(result.otherResources.some((r: any) => r.id === 'cond-bad')).toBe(false);
    expect(
      soapFlat.some((r: any) => r.id === 'cond-ok') ||
        result.otherResources.some((r: any) => r.id === 'cond-ok')
    ).toBe(true);
    expect(resources).toEqual(snapshot);
    expect(resources).toHaveLength(2);
  });
});

describe('categorizeResource Procedure education', () => {
  const encounter = { period: { start: '2026-10-30T07:00:00+07:00' } };

  const educationProcedure = {
    resourceType: 'Procedure',
    id: '60ae04e7-4b42-4695-832b-c84c828467ca',
    status: 'completed',
    category: {
      coding: [{ code: '409073007', display: 'Education', system: 'http://snomed.info/sct' }],
      text: 'Education',
    },
    code: {
      coding: [
        {
          code: '84635008',
          display: 'Disease process or condition education',
          system: 'http://snomed.info/sct',
        },
      ],
    },
    note: [{ text: 'Disease process or condition education' }],
    performedPeriod: {
      start: '2026-10-30T08:04:15+07:00',
      end: '2026-10-30T08:04:15+07:00',
    },
  };

  it('maps Procedure with object category 409073007 to Plan / Patient Educations', () => {
    const result = categorizeResource(educationProcedure, encounter);
    expect(result?.section).toBe('P');
    expect(result?.subsection).toBe('Patient Educations');
  });

  it('maps Procedure with array category display Education to Plan / Patient Educations', () => {
    const result = categorizeResource(
      { ...educationProcedure, category: [{ coding: [{ display: 'Education' }] }] },
      encounter
    );
    expect(result?.section).toBe('P');
    expect(result?.subsection).toBe('Patient Educations');
  });

  it('keeps education Procedure in Plan even when performed before the encounter', () => {
    const result = categorizeResource(
      { ...educationProcedure, performedPeriod: { start: '2026-10-01T08:00:00+07:00' } },
      encounter
    );
    expect(result?.section).toBe('P');
    expect(result?.subsection).toBe('Patient Educations');
  });

  it('does not map completed Procedure without education category to Patient Educations', () => {
    const result = categorizeResource({ ...educationProcedure, category: undefined }, encounter);
    expect(result?.subsection).not.toBe('Patient Educations');
  });

  it('groups the sample Procedure under Plan Patient Educations', () => {
    const result = groupResourcesBySOAP([educationProcedure], encounter);
    expect(result.grouped.P['Patient Educations']).toHaveLength(1);
    expect(result.grouped.P['Patient Educations'][0].id).toBe(educationProcedure.id);
  });
});

describe('groupResourcesBySOAP with E-Resep DocumentReference', () => {
  it('groups E-Resep DocumentReference into Plan section Medication (Prescription)', () => {
    const docRef = {
      author: [
        {
          display: 'dr. Contoh Satu, Sp.X',
          reference: 'Practitioner/10000000001',
        },
      ],
      category: [
        {
          coding: [
            {
              code: '18776-5',
              display: 'Plan of care note',
              system: 'http://loinc.org',
            },
          ],
        },
      ],
      content: [
        {
          attachment: {
            title: 'Homepage RS Contoh',
            url: 'https://example.org/',
          },
          format: {
            code: 'DF000001',
            display: 'Homepage Fasyankes',
            system: 'http://terminology.kemkes.go.id/CodeSystem/documentformat',
          },
        },
      ],
      context: {
        encounter: [
          {
            reference: 'Encounter/00000000-0000-4000-8000-000000000003',
          },
        ],
      },
      custodian: {
        display: 'RS SATUSEHAT',
        reference: 'Organization/100025610',
      },
      date: '2026-08-19T02:12:00+07:00',
      description: 'Instruksi Obat DIAH MAHMUDA tgl 2026-08-18T19:12:00+00:00',
      docStatus: 'final',
      id: '00000000-0000-4000-8000-000000000002',
      identifier: [
        {
          system: 'http://sys-ids.kemkes.go.id/prescription/100000001',
          use: 'official',
          value: '02-IK1260819-65258-presc001',
        },
      ],
      masterIdentifier: {
        system: 'http://sys-ids.kemkes.go.id/prescription/national',
        value: 'NRN-260917-6BNVFNZ',
      },
      resourceType: 'DocumentReference',
      status: 'current',
      type: {
        coding: [
          {
            code: '57833-6',
            display: 'Prescription for medication',
            system: 'http://loinc.org',
          },
        ],
      },
    };

    const result = groupResourcesBySOAP([docRef]);
    expect(result.grouped.P['Medication (Prescription)']).toBeDefined();
    expect(result.grouped.P['Medication (Prescription)']).toHaveLength(1);
    expect(result.grouped.P['Medication (Prescription)'][0].id).toBe(
      '00000000-0000-4000-8000-000000000002'
    );
  });
});
