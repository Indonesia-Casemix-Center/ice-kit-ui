import type { IceClient } from 'ice-kit-ui';

import { bundleMinimal } from '../../../src/__fixtures__/bundle-minimal';
import { claimDetailFixture } from '../../../src/__fixtures__/claim-detail';

const emptyBundle = { resourceType: 'Bundle', type: 'searchset', entry: [] };
const ok = <T>(data: T) => Promise.resolve(data);

const medication = (display: string) => ({
  status: 'completed',
  medicationCodeableConcept: { coding: [{ code: '93000000', display }] },
});
const forRequest = (id: string) => ({ reference: `MedicationRequest/${id}` });

const medications = [
  {
    resourceType: 'MedicationRequest',
    id: 'demo-req-1',
    ...medication('Obat Contoh 500 mg'),
    authoredOn: '2025-01-01T09:00:00+07:00',
    dosageInstruction: [{ text: '3 x 1 tablet' }],
  },
  {
    resourceType: 'MedicationDispense',
    id: 'demo-disp-1',
    ...medication('Obat Contoh 500 mg'),
    authorizingPrescription: [forRequest('demo-req-1')],
    whenHandedOver: '2025-01-01T10:00:00+07:00',
  },
  {
    resourceType: 'MedicationAdministration',
    id: 'demo-adm-1',
    ...medication('Obat Contoh 500 mg'),
    request: forRequest('demo-req-1'),
    effectiveDateTime: '2025-01-01T12:00:00+07:00',
  },
  {
    resourceType: 'MedicationRequest',
    id: 'demo-req-2',
    ...medication('Obat Contoh Pulang 10 mg'),
    authoredOn: '2025-01-03T09:00:00+07:00',
  },
];

const section = (code: string, ids: string[]) => ({
  code: { coding: [{ system: 'http://loinc.org', code }] },
  entry: ids.map(forRequest),
});

const bundle = {
  ...bundleMinimal,
  entry: [
    ...bundleMinimal.entry.map(({ resource }) =>
      resource.resourceType === 'Composition'
        ? {
            resource: {
              ...resource,
              section: [section('42346-7', ['demo-req-1']), section('75311-1', ['demo-req-2'])],
            },
          }
        : { resource }
    ),
    ...medications.map((resource) => ({ resource })),
  ],
};

/** In-memory IceClient backed by the synthetic fixtures. No network. */
export const mockClient = {
  baseUrl: '',
  getEncounterEverything: () => ok(bundle),
  getClaimDetailBySep: () => ok(claimDetailFixture),
  searchCoverageEligibilityResponseBySep: () => ok(emptyBundle),
  getFhirResourceHistory: () => ok({ resourceType: 'Bundle', type: 'history', entry: [] }),
  getResourceProvenance: () => ok(null),
} as unknown as IceClient;
