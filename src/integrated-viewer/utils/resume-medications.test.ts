import { it, expect, describe } from 'vitest';

import { describeMedication, buildResumeMedications } from './resume-medications';

const request = { resourceType: 'MedicationRequest', id: 'req-1' };
const dispense = {
  resourceType: 'MedicationDispense',
  id: 'disp-1',
  authorizingPrescription: [{ reference: 'MedicationRequest/req-1' }],
};
const administration = {
  resourceType: 'MedicationAdministration',
  id: 'adm-1',
  request: { reference: 'MedicationRequest/req-1' },
};
const statement = { resourceType: 'MedicationStatement', id: 'stm-1' };

const onAdmission = (section: any[], all: any[]) =>
  buildResumeMedications(section, all, { requireAdministration: true }).rows;
const discharge = (section: any[], all: any[]) =>
  buildResumeMedications(section, all, { requireAdministration: false }).rows;

describe('buildResumeMedications', () => {
  it('keeps an incomplete medication as a row', () => {
    expect(discharge([request], [request])).toMatchObject([{ request, complete: false }]);
    expect(onAdmission([request], [request])).toMatchObject([{ request, complete: false }]);
  });

  it('treats dispense as optional on admission, required on discharge', () => {
    expect(onAdmission([request], [request, administration])[0].complete).toBe(true);
    expect(onAdmission([request], [request, dispense])[0].complete).toBe(false);
    expect(discharge([request], [request, dispense])[0].complete).toBe(true);
    expect(discharge([request], [request, administration])[0].complete).toBe(false);
  });

  it('makes one row for a chain and drops administration on discharge', () => {
    const all = [request, dispense, administration];
    expect(onAdmission(all, all)).toMatchObject([
      { dispenses: [dispense], administrations: [administration] },
    ]);
    expect(discharge(all, all)).toMatchObject([{ dispenses: [dispense], administrations: [] }]);
  });

  it('ignores entered-in-error resources', () => {
    const all = [request, { ...dispense, status: 'entered-in-error' }];
    expect(discharge([request], all)).toMatchObject([{ dispenses: [], complete: false }]);
  });

  it('keeps a dispense without a request as an incomplete row', () => {
    const orphan = { resourceType: 'MedicationDispense', id: 'disp-2' };
    expect(discharge([orphan], [orphan])).toMatchObject([{ dispenses: [orphan], complete: false }]);
  });

  it('keeps MedicationStatement as its own row and passes other resources through', () => {
    const other = { resourceType: 'Observation', id: 'obs-1' };
    const result = buildResumeMedications([statement, other], [], {
      requireAdministration: true,
    });
    expect(result.rows).toMatchObject([{ statement, complete: true }]);
    expect(result.others).toEqual([other]);
  });
});

describe('buildResumeMedications questionnaires', () => {
  it('carries the review questionnaires onto the row', () => {
    const qr = { resourceType: 'QuestionnaireResponse', id: 'qr-1' };
    const grouped = { ...request, __relatedMedicationResources: { questionnaires: [qr] } };
    expect(onAdmission([grouped], [request])[0].questionnaires).toEqual([qr]);
  });
});

describe('describeMedication', () => {
  it('reads name, code and form from a referenced Medication', () => {
    const medication = {
      resourceType: 'Medication',
      id: 'med-1',
      code: { coding: [{ code: '123', display: 'Obat Contoh' }] },
      form: { coding: [{ display: 'Tablet' }] },
    };
    const resource = { medicationReference: { reference: 'Medication/med-1' } };
    expect(describeMedication(resource, [medication])).toEqual({
      name: 'Obat Contoh',
      code: '123',
      form: 'Tablet',
    });
  });
});
