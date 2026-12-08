import { it, expect, describe } from 'vitest';

import {
  getTriageLevel,
  isEnteredInError,
  findSectionObject,
  getResourcesByType,
  getTriageBorderColor,
  getTriageValueCoding,
  findSectionReferences,
  getChargeItemUnitPrice,
  getExtensionValueMoney,
  getChargeItemTotalPrice,
  isTriageIndexObservation,
  getCodeableConceptDisplay,
  TRIAGE_LEVEL_BORDER_COLOR,
  isAbnormalObservationInterpretation,
  CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL,
  CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL,
} from './fhir-helpers';

describe('isEnteredInError', () => {
  it('matches Observation status entered-in-error', () => {
    expect(isEnteredInError({ resourceType: 'Observation', status: 'entered-in-error' })).toBe(
      true
    );
    expect(isEnteredInError({ resourceType: 'Observation', status: 'final' })).toBe(false);
  });

  it('matches Goal lifecycleStatus entered-in-error and ignores active', () => {
    expect(isEnteredInError({ resourceType: 'Goal', lifecycleStatus: 'entered-in-error' })).toBe(
      true
    );
    expect(isEnteredInError({ resourceType: 'Goal', lifecycleStatus: 'active' })).toBe(false);
  });

  it('matches Condition and AllergyIntolerance verificationStatus, including non-first coding', () => {
    expect(
      isEnteredInError({
        resourceType: 'Condition',
        verificationStatus: {
          coding: [{ code: 'unconfirmed' }, { code: 'entered-in-error' }],
        },
      })
    ).toBe(true);
    expect(
      isEnteredInError({
        resourceType: 'AllergyIntolerance',
        verificationStatus: { coding: [{ code: 'entered-in-error' }] },
      })
    ).toBe(true);
    expect(
      isEnteredInError({
        resourceType: 'Condition',
        verificationStatus: { coding: [{ code: 'confirmed' }] },
        clinicalStatus: { coding: [{ code: 'active' }] },
      })
    ).toBe(false);
  });

  it('does not match Patient or other resources without those elements', () => {
    expect(isEnteredInError({ resourceType: 'Patient', id: 'p1' })).toBe(false);
    expect(isEnteredInError(null)).toBe(false);
  });
});

describe('getResourcesByType with entered-in-error', () => {
  it('omits matching resources from the result and leaves the bundle entry array unchanged', () => {
    const bundle = {
      resourceType: 'Bundle',
      entry: [
        {
          resource: {
            resourceType: 'Condition',
            id: 'ok',
            verificationStatus: { coding: [{ code: 'confirmed' }] },
          },
        },
        {
          resource: {
            resourceType: 'Condition',
            id: 'bad',
            verificationStatus: { coding: [{ code: 'entered-in-error' }] },
          },
        },
        { resource: { resourceType: 'Observation', id: 'obs-bad', status: 'entered-in-error' } },
        { resource: { resourceType: 'Observation', id: 'obs-ok', status: 'final' } },
      ],
    };
    const entrySnapshot = structuredClone(bundle.entry);

    const conditions = getResourcesByType(bundle, 'Condition');
    const observations = getResourcesByType(bundle, 'Observation');

    expect(conditions.map((c) => c.id)).toEqual(['ok']);
    expect(observations.map((o) => o.id)).toEqual(['obs-ok']);
    expect(bundle.entry).toEqual(entrySnapshot);
    expect(bundle.entry).toHaveLength(4);
  });
});

describe('getCodeableConceptDisplay', () => {
  it('returns fallback for nullish values', () => {
    expect(getCodeableConceptDisplay(undefined, '—')).toBe('—');
    expect(getCodeableConceptDisplay(null, '-')).toBe('-');
  });

  it('returns strings, numbers, and booleans as text', () => {
    expect(getCodeableConceptDisplay('inpatient')).toBe('inpatient');
    expect(getCodeableConceptDisplay(12)).toBe('12');
    expect(getCodeableConceptDisplay(true)).toBe('true');
  });

  it('extracts display from a FHIR Coding', () => {
    expect(
      getCodeableConceptDisplay({
        system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
        code: 'IMP',
        display: 'inpatient encounter',
      })
    ).toBe('inpatient encounter');
  });

  it('falls back to code when Coding has no display', () => {
    expect(getCodeableConceptDisplay({ code: 'AMB' }, '—')).toBe('AMB');
  });

  it('extracts text and coding from a CodeableConcept', () => {
    expect(
      getCodeableConceptDisplay({
        coding: [{ code: 'stage-2', display: 'Stage II' }],
      })
    ).toBe('Stage II');

    expect(
      getCodeableConceptDisplay({
        text: 'Stage text',
        coding: [{ code: 'stage-2', display: 'Stage II' }],
      })
    ).toBe('Stage text');
  });

  it('does not return the object when CodeableConcept has only coding', () => {
    const result = getCodeableConceptDisplay({ coding: [{ code: 'IMP' }] }, '—');
    expect(typeof result).toBe('string');
    expect(result).toBe('IMP');
  });
});

describe('isAbnormalObservationInterpretation', () => {
  it('returns false for empty, dash, and normal-family codes', () => {
    expect(isAbnormalObservationInterpretation(null)).toBe(false);
    expect(isAbnormalObservationInterpretation(undefined)).toBe(false);
    expect(isAbnormalObservationInterpretation('')).toBe(false);
    expect(isAbnormalObservationInterpretation('-')).toBe(false);
    expect(isAbnormalObservationInterpretation('Normal')).toBe(false);
    expect(
      isAbnormalObservationInterpretation({ coding: [{ code: 'N', display: 'Normal' }] })
    ).toBe(false);
    expect(isAbnormalObservationInterpretation({ coding: [{ code: 'NEG' }] })).toBe(false);
    expect(isAbnormalObservationInterpretation({ coding: [{ code: 'ND' }] })).toBe(false);
    expect(isAbnormalObservationInterpretation({ coding: [{ code: 'NR' }] })).toBe(false);
  });

  it('returns true for HL7 abnormal / high / low / positive codes', () => {
    const codes = [
      'A',
      'AA',
      'H',
      'HH',
      'HU',
      'HX',
      'L',
      'LL',
      'LU',
      'LX',
      'POS',
      'DET',
      'RR',
      'WR',
      'R',
      '<',
      '>',
      'EX',
    ];
    for (const code of codes) {
      expect(isAbnormalObservationInterpretation({ coding: [{ code }] })).toBe(true);
    }
  });

  it('falls back to display/text matching when code is missing or unknown', () => {
    expect(isAbnormalObservationInterpretation({ text: 'Abnormal' })).toBe(true);
    expect(isAbnormalObservationInterpretation({ text: 'Anomali' })).toBe(true);
    expect(
      isAbnormalObservationInterpretation({ coding: [{ code: 'UNKNOWN', display: 'High' }] })
    ).toBe(true);
    expect(isAbnormalObservationInterpretation('kritis')).toBe(true);
    expect(isAbnormalObservationInterpretation('nilai tinggi')).toBe(true);
    expect(isAbnormalObservationInterpretation('rendah')).toBe(true);
    expect(isAbnormalObservationInterpretation('positif')).toBe(true);
    expect(isAbnormalObservationInterpretation('Normal')).toBe(false);
    expect(isAbnormalObservationInterpretation('negatif')).toBe(false);
  });

  it('prefers normal code over abnormal-looking display text', () => {
    expect(
      isAbnormalObservationInterpretation({
        coding: [{ code: 'N', display: 'Abnormal lookalike' }],
      })
    ).toBe(false);
  });
});

describe('ChargeItem Kemkes price extensions', () => {
  const chargeItemWithExtensions = {
    resourceType: 'ChargeItem',
    id: 'ci-1',
    // Virtual / legacy fields must be ignored by getChargeItem*
    unitPrice: 170000,
    total: 340000,
    priceComponent: [{ amount: { value: 999 } }],
    extension: [
      {
        url: CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL,
        valueMoney: { currency: 'IDR', value: 85000 },
      },
      {
        url: CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL,
        valueMoney: { currency: 'IDR', value: 170000 },
      },
    ],
  };

  it('reads unitPrice and totalPrice from exact Kemkes extension URLs', () => {
    expect(getChargeItemUnitPrice(chargeItemWithExtensions)).toBe(85000);
    expect(getChargeItemTotalPrice(chargeItemWithExtensions)).toBe(170000);
  });

  it('ignores virtual top-level unitPrice / total and Invoice-style priceComponent', () => {
    expect(getChargeItemUnitPrice(chargeItemWithExtensions)).not.toBe(170000);
    expect(getChargeItemTotalPrice(chargeItemWithExtensions)).not.toBe(340000);
    expect(getChargeItemUnitPrice(chargeItemWithExtensions)).not.toBe(999);
  });

  it('returns undefined when extensions are missing or invalid', () => {
    expect(getChargeItemUnitPrice(undefined)).toBeUndefined();
    expect(getChargeItemTotalPrice(null)).toBeUndefined();
    expect(getChargeItemUnitPrice({ unitPrice: 100, extension: [] } as any)).toBeUndefined();
    expect(
      getChargeItemUnitPrice({
        extension: [{ url: CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL, valueMoney: { value: 'x' } }],
      })
    ).toBeUndefined();
    expect(
      getExtensionValueMoney(
        {
          extension: [
            {
              url: 'https://fhir.kemkes.go.id/r4/StructureDefinition/other',
              valueMoney: { value: 1 },
            },
          ],
        },
        CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL
      )
    ).toBeUndefined();
  });

  it('does not match fuzzy / partial extension URLs', () => {
    expect(
      getChargeItemUnitPrice({
        extension: [
          {
            url: 'https://example.com/unitPrice',
            valueMoney: { value: 1 },
          },
        ],
      })
    ).toBeUndefined();
  });
});

describe('triage color helpers', () => {
  const makeTriageObservation = (valueCoding: {
    code?: string;
    display?: string;
    text?: string;
  }) => ({
    resourceType: 'Observation',
    code: {
      coding: [
        {
          system: 'http://snomed.info/sct',
          code: '273887006',
          display: 'Triage index (assessment scale)',
        },
      ],
    },
    valueCodeableConcept: {
      coding:
        valueCoding.code || valueCoding.display
          ? [
              {
                system: 'http://snomed.info/sct',
                ...(valueCoding.code ? { code: valueCoding.code } : {}),
                ...(valueCoding.display ? { display: valueCoding.display } : {}),
              },
            ]
          : [],
      text: valueCoding.text,
    },
  });

  it('detects triage index Observation by SNOMED 273887006', () => {
    expect(isTriageIndexObservation(makeTriageObservation({ code: '371244009' }))).toBe(true);
    expect(
      isTriageIndexObservation({
        resourceType: 'Observation',
        code: { coding: [{ code: '8867-4' }] },
      })
    ).toBe(false);
    expect(isTriageIndexObservation({ resourceType: 'Condition' })).toBe(false);
    expect(isTriageIndexObservation(null)).toBe(false);
  });

  it('maps all five SNOMED CT color codes to levels 1–5', () => {
    const cases: Array<{ code: string; level: 1 | 2 | 3 | 4 | 5 }> = [
      { code: '371240000', level: 1 },
      { code: '371242008', level: 2 },
      { code: '371244009', level: 3 },
      { code: '371246006', level: 4 },
      { code: '405738005', level: 5 },
    ];

    for (const { code, level } of cases) {
      const resource = makeTriageObservation({ code });
      expect(getTriageLevel(resource)).toBe(level);
      expect(getTriageBorderColor(resource)).toBe(TRIAGE_LEVEL_BORDER_COLOR[level]);
    }
  });

  it('falls back to Level N text when coding is missing', () => {
    const resource = makeTriageObservation({
      text: 'Level 3 -- Urgent (Darurat tidak gawat, >= 2 tindakan)',
    });
    expect(getTriageLevel(resource)).toBe(3);
    expect(getTriageBorderColor(resource)).toBe(TRIAGE_LEVEL_BORDER_COLOR[3]);
  });

  it('falls back to Level N from coding display text', () => {
    const resource = makeTriageObservation({
      display: 'Level 1 Immediate',
    });
    expect(getTriageLevel(resource)).toBe(1);
    expect(getTriageBorderColor(resource)).toBe(TRIAGE_LEVEL_BORDER_COLOR[1]);
  });

  it('returns null for non-triage resources and unresolved values', () => {
    expect(
      getTriageLevel({
        resourceType: 'Observation',
        code: { coding: [{ code: '8867-4' }] },
        valueCodeableConcept: { coding: [{ code: '371244009' }] },
      })
    ).toBeNull();
    expect(getTriageBorderColor(makeTriageObservation({ code: 'unknown' }))).toBeNull();
    expect(getTriageBorderColor(null)).toBeNull();
  });

  it('returns SNOMED color coding used for triage INTERPRETASI', () => {
    const cases: Array<{ code: string; display: string }> = [
      { code: '371240000', display: 'Merah' },
      { code: '371242008', display: 'Oranye' },
      { code: '371244009', display: 'Kuning' },
      { code: '371246006', display: 'Hijau' },
      { code: '405738005', display: 'Biru' },
    ];

    for (const { code, display } of cases) {
      expect(getTriageValueCoding(makeTriageObservation({ code, display }))).toEqual({
        code,
        display,
        system: 'http://snomed.info/sct',
      });
    }
  });

  it('returns empty display when coding has code but no display', () => {
    expect(getTriageValueCoding(makeTriageObservation({ code: '371244009' }))).toEqual({
      code: '371244009',
      display: '',
      system: 'http://snomed.info/sct',
    });
  });

  it('returns null from getTriageValueCoding when no color SNOMED code', () => {
    expect(
      getTriageValueCoding(
        makeTriageObservation({
          text: 'Level 3 -- Urgent (Darurat tidak gawat, >= 2 tindakan)',
        })
      )
    ).toBeNull();
    expect(getTriageValueCoding(makeTriageObservation({ code: 'unknown' }))).toBeNull();
    expect(
      getTriageValueCoding({
        resourceType: 'Observation',
        code: { coding: [{ code: '8867-4' }] },
        valueCodeableConcept: { coding: [{ code: '371244009', display: 'Kuning' }] },
      })
    ).toBeNull();
  });
});

describe('section lookup coding system matching', () => {
  const composition = {
    section: [
      {
        code: { coding: [{ code: 'TK000003', system: 'https://terminology.kemkes.go.id' }] },
        section: [
          {
            code: { coding: [{ code: '10154-3', system: 'https://loinc.org' }] },
            entry: [{ reference: 'Condition/abc' }],
          },
        ],
      },
      { code: { coding: [{ code: '8648-8', system: 'https://loinc.org' }] }, title: 'Hospital' },
    ],
  };

  it('findSectionReferences matches across http/https', () => {
    expect(findSectionReferences(composition, '10154-3', 'http://loinc.org')).toEqual([
      'Condition/abc',
    ]);
    expect(
      findSectionReferences(
        {
          section: [
            {
              code: { coding: [{ code: 'x', system: 'http://loinc.org' }] },
              entry: [{ reference: 'A/1' }],
            },
          ],
        },
        'x',
        'https://loinc.org'
      )
    ).toEqual(['A/1']);
  });

  it('findSectionObject matches across http/https, including nested', () => {
    expect(findSectionObject(composition, '8648-8', 'http://loinc.org')?.title).toBe('Hospital');
    expect(findSectionObject(composition, '10154-3', 'http://loinc.org')).not.toBeNull();
  });

  it('does not match a different system with the same code', () => {
    expect(findSectionObject(composition, '8648-8', 'http://snomed.info/sct')).toBeNull();
    expect(findSectionReferences(composition, '10154-3', 'http://snomed.info/sct')).toEqual([]);
  });

  it('resolves nested surgical safety checklist sections', () => {
    const surgicalComposition = {
      section: [
        {
          code: { coding: [{ code: '78503-0', system: 'http://loinc.org' }] },
          title: 'Surgical Safety Checklist Section',
          section: [
            {
              code: {
                coding: [{ code: 'surgical-sign-in', system: 'http://terminology.kemkes.go.id' }],
              },
              entry: [{ reference: 'Observation/sign-in' }],
              title: 'Sign In',
            },
            {
              code: { coding: [{ code: '415682000', system: 'http://snomed.info/sct' }] },
              entry: [{ reference: 'Observation/time-out' }],
              title: 'Time Out',
            },
            {
              code: {
                coding: [{ code: 'surgical-sign-out', system: 'http://terminology.kemkes.go.id' }],
              },
              entry: [{ reference: 'Observation/sign-out' }],
              title: 'Sign Out',
            },
          ],
        },
      ],
    };

    expect(
      findSectionObject(surgicalComposition, 'surgical-sign-in', 'http://terminology.kemkes.go.id')
        ?.title
    ).toBe('Sign In');
    expect(
      findSectionReferences(surgicalComposition, '415682000', 'http://snomed.info/sct')
    ).toEqual(['Observation/time-out']);
    expect(
      findSectionReferences(
        surgicalComposition,
        'surgical-sign-out',
        'http://terminology.kemkes.go.id'
      )
    ).toEqual(['Observation/sign-out']);
  });
});
