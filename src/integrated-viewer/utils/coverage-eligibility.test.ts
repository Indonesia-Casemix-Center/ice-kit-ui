import { it, expect, describe } from 'vitest';

import {
  extractCoverageEligibilityResponse,
  extractSepFromCoverageEligibilityResponse,
  extractParticipantNoFromCoverageEligibilityResponse,
} from './fhir-helpers';

describe('CoverageEligibilityResponse Helpers', () => {
  const sampleCovEligRes = {
    resourceType: 'CoverageEligibilityResponse',
    id: '00000000-0000-4000-8000-000000000001',
    status: 'active',
    purpose: ['validation'],
    outcome: 'complete',
    disposition: 'Peserta aktif',
    identifier: [
      {
        use: 'official',
        type: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
              code: 'NIIP',
              display: 'National Insurance Payor Identifier (Payor)',
            },
          ],
        },
        system: 'http://sys-ids.kemkes.go.id/claim-number/100028093',
        value: '0000R0000000V000001',
        period: {
          start: '2026-08-01T00:00:00+07:00',
          end: '2026-08-01T00:00:00+07:00',
        },
      },
      {
        system: 'http://sys-ids.kemkes.go.id/creator',
        value: '100028093',
      },
    ],
    contained: [
      {
        resourceType: 'Coverage',
        id: 'data-kepesertaan-bpjs',
        status: 'active',
        subscriberId: '0000000000001',
        identifier: [
          {
            system: 'https://sys-ids.kemkes.go.id/insurance-subscriber/100071505',
            value: '0000000000001',
          },
        ],
        class: [
          {
            type: {
              coding: [
                {
                  code: 'group',
                  display: 'Group',
                  system: 'http://terminology.hl7.org/CodeSystem/coverage-class',
                },
              ],
            },
            value: 'pbi-apbn',
            name: 'PBI APBN',
          },
          {
            type: {
              coding: [
                {
                  code: 'class',
                  display: 'Class',
                  system: 'http://terminology.hl7.org/CodeSystem/coverage-class',
                },
              ],
            },
            value: '3',
            name: 'Kelas 3',
          },
        ],
      },
    ],
  };

  const sampleBundle = {
    resourceType: 'Bundle',
    entry: [
      {
        resource: {
          resourceType: 'Encounter',
          id: 'enc-1',
        },
      },
      {
        resource: sampleCovEligRes,
      },
    ],
  };

  it('extracts CoverageEligibilityResponse from bundle', () => {
    const res = extractCoverageEligibilityResponse(sampleBundle);
    expect(res).toBeDefined();
    expect(res?.id).toBe('00000000-0000-4000-8000-000000000001');
    expect(res?.resourceType).toBe('CoverageEligibilityResponse');
  });

  it('extracts CoverageEligibilityResponse from array of encounter bundles', () => {
    const bundleWithoutCovElig = {
      resourceType: 'Bundle',
      entry: [{ resource: { resourceType: 'Encounter', id: 'enc-2' } }],
    };
    const res = extractCoverageEligibilityResponse([bundleWithoutCovElig, sampleBundle]);
    expect(res).toBeDefined();
    expect(res?.id).toBe('00000000-0000-4000-8000-000000000001');
  });

  it('extracts SEP number from CoverageEligibilityResponse', () => {
    const sep = extractSepFromCoverageEligibilityResponse(sampleCovEligRes);
    expect(sep).toBe('0000R0000000V000001');
  });

  it('extracts participant number (No. Peserta) from CoverageEligibilityResponse', () => {
    const nokartu = extractParticipantNoFromCoverageEligibilityResponse(sampleCovEligRes);
    expect(nokartu).toBe('0000000000001');
  });

  it('returns undefined gracefully when resource is empty or missing identifier', () => {
    expect(extractCoverageEligibilityResponse(null)).toBeUndefined();
    expect(extractSepFromCoverageEligibilityResponse(null)).toBeUndefined();
    expect(extractParticipantNoFromCoverageEligibilityResponse(null)).toBeUndefined();
    expect(extractSepFromCoverageEligibilityResponse({ identifier: [] })).toBeUndefined();
  });

  it('correctly handles SatuSehat Klaim JKN template with contained Coverage and CoverageEligibilityRequest', () => {
    const satuSehatTemplate = {
      resourceType: 'CoverageEligibilityResponse',
      identifier: [
        {
          use: 'official',
          system: 'http://sys-ids.kemkes.go.id/claim-number/10000004',
          value: '0000R0000000V000002',
          type: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
                code: 'NIIP',
                display: 'National Insurance Payor Identifier (Payor)',
              },
            ],
          },
        },
      ],
      status: 'active',
      contained: [
        {
          id: 'data-kepesertaan-bpjs',
          resourceType: 'Coverage',
          identifier: [
            {
              system: 'https://sys-ids.kemkes.go.id/insurance-subscriber/10000004',
              value: '0000000000002',
            },
          ],
          subscriberId: '0000000000002',
          class: [
            {
              type: {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/coverage-class',
                    code: 'group',
                    display: 'Group',
                  },
                ],
              },
              value: 'ppu-pegawai-swasta',
              name: 'Pegawai Swasta',
            },
            {
              type: {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/coverage-class',
                    code: 'class',
                    display: 'Class',
                  },
                ],
              },
              value: '1',
              name: 'Kelas 1',
            },
          ],
        },
        {
          id: 'CoverageEligibilityRequest00001',
          resourceType: 'CoverageEligibilityRequest',
          servicedDate: '2023-06-04',
          item: [
            {
              diagnosis: [
                {
                  diagnosisCodeableConcept: {
                    coding: [
                      {
                        system: 'http://hl7.org/fhir/sid/icd-10',
                        code: 'E03.9',
                        display: 'Hypothyroidism, unspecified',
                      },
                    ],
                  },
                },
              ],
            },
          ],
        },
      ],
    };

    expect(extractSepFromCoverageEligibilityResponse(satuSehatTemplate)).toBe(
      '0000R0000000V000002'
    );
    expect(extractParticipantNoFromCoverageEligibilityResponse(satuSehatTemplate)).toBe(
      '0000000000002'
    );
  });
});
