import { it, expect, describe } from 'vitest';

import { bundleMinimal } from '~/__fixtures__/bundle-minimal';

import { categorizeResource } from './soap-mapper';
import {
  stripHtml,
  entriesFrom,
  formatCurrency,
  parseComposition,
  lookupRefResource,
  getResourcesByType,
  getObservationValue,
  isInpatientEncounter,
  isEmergencyEncounter,
  isObservationVitalSign,
  getEncounterIdFromResources,
} from './fhir-helpers';

const bundle = bundleMinimal as any;
const [encounter] = getResourcesByType(bundle, 'Encounter');
const [observation] = getResourcesByType(bundle, 'Observation');
const [composition] = getResourcesByType(bundle, 'Composition');

describe('fhir-helpers on the synthetic bundle', () => {
  it('unwraps bundle entries and filters by type', () => {
    expect(entriesFrom(bundle)).toHaveLength(5);
    expect(getResourcesByType(bundle, 'Condition')).toHaveLength(1);
    expect(getResourcesByType(bundle, 'Nope')).toEqual([]);
  });

  it('finds the encounter id and resolves references', () => {
    expect(getEncounterIdFromResources(bundle)).toBe(encounter.id);
    expect(lookupRefResource(`Patient/${bundle.entry[0].resource.id}`, entriesFrom(bundle))).toBe(
      bundle.entry[0].resource
    );
    expect(lookupRefResource('Patient/missing', entriesFrom(bundle))).toBeFalsy();
  });

  it('classifies the encounter class', () => {
    expect(isInpatientEncounter(encounter)).toBe(true);
    expect(isEmergencyEncounter(encounter)).toBe(false);
  });

  it('reads observation values and vital-sign status', () => {
    expect(getObservationValue(observation)).toMatch(/72/);
    expect(typeof isObservationVitalSign(observation)).toBe('boolean');
  });

  it('parses a composition without sections', () => {
    expect(parseComposition(composition)).toMatchSnapshot();
  });

  it('formats currency and strips html', () => {
    expect(formatCurrency(1500000)).toMatchSnapshot();
    expect(formatCurrency(null)).toMatchSnapshot();
    expect(stripHtml('<p>Halo <b>dunia</b></p>')).toBe('Halo dunia');
  });
});

describe('categorizeResource', () => {
  it('assigns each clinical fixture resource a SOAP category', () => {
    const result = Object.fromEntries(
      bundle.entry.map((e: any) => {
        const c = categorizeResource(e.resource, encounter);
        return [e.resource.resourceType, c && { section: c.section, subsection: c.subsection }];
      })
    );
    expect(result).toMatchSnapshot();
  });
});
