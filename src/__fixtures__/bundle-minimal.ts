import { FIXTURE_IDS as ID } from './ids';

/** Smallest useful `Encounter/$everything` bundle: Patient, Encounter, Condition, Observation, Composition. */
export const bundleMinimal = {
  resourceType: 'Bundle',
  type: 'searchset',
  id: '00000000-0000-4000-8000-000000000100',
  entry: [
    {
      resource: {
        resourceType: 'Patient',
        id: ID.patient,
        name: [{ text: 'Pasien Contoh' }],
        gender: 'female',
        birthDate: '1990-01-01',
      },
    },
    {
      resource: {
        resourceType: 'Encounter',
        id: ID.encounter,
        status: 'finished',
        class: {
          system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
          code: 'IMP',
          display: 'inpatient encounter',
        },
        subject: { reference: `Patient/${ID.patient}`, display: 'Pasien Contoh' },
        period: { start: '2025-01-01T08:00:00+07:00', end: '2025-01-03T10:00:00+07:00' },
      },
    },
    {
      resource: {
        resourceType: 'Condition',
        id: ID.condition,
        subject: { reference: `Patient/${ID.patient}` },
        encounter: { reference: `Encounter/${ID.encounter}` },
        code: {
          coding: [
            {
              system: 'http://hl7.org/fhir/sid/icd-10',
              code: 'A00',
              display: 'Synthetic condition',
            },
          ],
        },
      },
    },
    {
      resource: {
        resourceType: 'Observation',
        id: ID.observation,
        status: 'final',
        subject: { reference: `Patient/${ID.patient}` },
        encounter: { reference: `Encounter/${ID.encounter}` },
        code: { text: 'Synthetic heart rate' },
        valueQuantity: { value: 72, unit: '/min' },
      },
    },
    {
      resource: {
        resourceType: 'Composition',
        id: ID.composition,
        status: 'final',
        title: 'Synthetic resume',
        subject: { reference: `Patient/${ID.patient}` },
        encounter: { reference: `Encounter/${ID.encounter}` },
        date: '2025-01-03T10:00:00+07:00',
        author: [{ display: 'dr. Contoh Satu, Sp.X' }],
        type: {
          coding: [{ system: 'http://loinc.org', code: '18842-5', display: 'Discharge summary' }],
        },
        section: [],
      },
    },
  ],
} as const;
