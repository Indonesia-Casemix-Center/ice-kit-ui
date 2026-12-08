import type {
  FHIRCoding,
  FHIREncounter,
  EncounterLocation,
  FHIRCompositionSection,
} from '~/shared/types/fhir';

import { getActiveLocale } from '~/shared/locale';

export type FormatCurrencyOptions = {
  /** When false, Indonesian grouping only (no Rp). Default true. */
  withCurrencySymbol?: boolean;
  /**
   * Decimal places to keep. Default 0 (whole rupiah).
   * Fractional digits are shown only when the value has them.
   */
  maximumFractionDigits?: number;
};

export function formatCurrency(value?: number | string | null, options?: FormatCurrencyOptions) {
  if (value == null || value === '') return '-';
  const num = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(num)) return String(value);
  const maximumFractionDigits = options?.maximumFractionDigits ?? 0;
  const digitOptions = {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  };
  if (options?.withCurrencySymbol === false) {
    return num.toLocaleString(getActiveLocale(), digitOptions);
  }
  return num.toLocaleString(getActiveLocale(), {
    style: 'currency',
    currency: 'IDR',
    ...digitOptions,
  });
}

/** Kemkes ChargeItem extension: unit price (Money). */
export const CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL =
  'https://fhir.kemkes.go.id/r4/StructureDefinition/unitPrice';

/** Kemkes ChargeItem extension: total price (Money). */
export const CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL =
  'https://fhir.kemkes.go.id/r4/StructureDefinition/totalPrice';

type FhirExtensionValueMoney = {
  url?: string;
  valueMoney?: { value?: number | string | null; currency?: string };
};

/**
 * Reads a Money value from a FHIR extension with an exact URL match.
 * Returns undefined when the extension is missing or the value is not a finite number.
 */
export function getExtensionValueMoney(
  resource: { extension?: FhirExtensionValueMoney[] } | null | undefined,
  url: string
): number | undefined {
  if (!resource?.extension || !url) return undefined;
  const ext = resource.extension.find((e) => e.url === url);
  const raw = ext?.valueMoney?.value;
  if (raw === null || raw === undefined || raw === '') return undefined;
  const num = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(num) ? num : undefined;
}

/** ChargeItem unit price from Kemkes unitPrice extension only. */
export function getChargeItemUnitPrice(
  resource: { extension?: FhirExtensionValueMoney[] } | null | undefined
): number | undefined {
  return getExtensionValueMoney(resource, CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL);
}

/** ChargeItem total price from Kemkes totalPrice extension only. */
export function getChargeItemTotalPrice(
  resource: { extension?: FhirExtensionValueMoney[] } | null | undefined
): number | undefined {
  return getExtensionValueMoney(resource, CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL);
}

export function prettyDate(v?: string | null) {
  if (!v) return 'N/A';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return v as string;
    return d.toLocaleString();
  } catch {
    return v as string;
  }
}

export function stripHtml(s?: string) {
  if (!s) return '';
  return s.replace(/<[^>]+>/g, '');
}

export function entriesFrom(enc: any): any[] {
  if (!enc) return [];
  if (Array.isArray(enc)) return enc;
  if (Array.isArray(enc.entry)) return enc.entry.map((e: any) => e.resource || e);
  if (Array.isArray(enc?.resource)) return enc.resource;
  return [];
}

/**
 * True when the resource carries entered-in-error on the element that type uses:
 * status / lifecycleStatus (code string) or verificationStatus (CodeableConcept).
 * Does not remove the resource from a Bundle — callers skip at render/read time.
 */
export function isEnteredInError(resource: any): boolean {
  if (!resource) return false;
  if (resource.status === 'entered-in-error') return true;
  if (resource.lifecycleStatus === 'entered-in-error') return true;
  const codings = resource.verificationStatus?.coding;
  if (Array.isArray(codings) && codings.some((c: any) => c?.code === 'entered-in-error')) {
    return true;
  }
  return false;
}

export function getResourcesByType(entriesOrEnc: any, type: string): any[] {
  const arr = Array.isArray(entriesOrEnc) ? entriesOrEnc : entriesFrom(entriesOrEnc);
  return arr
    .map((e: any) => (e.resource ? e.resource : e))
    .filter((r: any) => r && r.resourceType === type && !isEnteredInError(r));
}

export function getEncounterIdFromResources(entriesOrEnc: any): string | undefined {
  const encounters = getResourcesByType(entriesOrEnc, 'Encounter');
  return encounters[0]?.id as string | undefined;
}

export function parseComposition(composition: any) {
  if (!composition) return { title: null, sections: [] as any[] };
  const title = composition.title || composition.identifier?.value || 'Composition';
  const sections: any[] = [];

  const recurse = (secs: any[] = []) => {
    secs.forEach((s: any) => {
      const obj: any = {
        title: s.title || s.code?.coding?.[0]?.display || 'Section',
        entries: [],
        text: s.text?.div || '',
      };
      if (Array.isArray(s.entry)) {
        obj.entries = s.entry.map((en: any) => (en.reference ? en.reference : en)).filter(Boolean);
      }
      sections.push(obj);
      if (Array.isArray(s.section) && s.section.length) recurse(s.section);
    });
  };

  if (Array.isArray(composition.section)) recurse(composition.section);
  return { title, sections };
}

/**
 * Looks up a resource from bundle entries or resources array by its reference string.
 * Handles both bundle entries (with .resource property) and direct resource arrays.
 * Matches by both resourceType and ID for accuracy.
 *
 * @param ref - The reference string (e.g., "Condition/00000000-0000-4000-8000-000000000007")
 * @param bundleEntries - Array of bundle entries, resources, or a bundle object with entry array
 * @returns The matching resource object, or null if not found
 *
 * @example
 * const condition = lookupRefResource("Condition/00000000-0000-4000-8000-000000000007", bundleEntries);
 * // Returns the Condition resource object
 */
export function lookupRefResource(ref: string, bundleEntries: any = []) {
  if (!ref) return null;
  try {
    // Parse the reference to extract resource type and ID
    // Format: "ResourceType/id" or "ResourceType/id/_history/version"
    const parts = ref.split('/');
    if (parts.length < 2) {
      // Fallback: try to match by ID only (backward compatibility)
      const short = ref.split('/').pop();
      if (!short) return null;
      const entries = entriesFrom(bundleEntries);
      const found = entries.find((e: any) => {
        const actualResource = e.resource || e;
        return (
          actualResource.id === short ||
          (actualResource.fullUrl && actualResource.fullUrl.endsWith(short))
        );
      });
      const res = found ? found.resource || found : null;
      if (res && isEnteredInError(res)) return null;
      return res;
    }

    const resourceType = parts[0];
    const resourceId = parts[1];

    if (!resourceType || !resourceId) {
      return null;
    }

    // Normalize resources using entriesFrom to handle bundles and arrays
    const entries = entriesFrom(bundleEntries);

    // Find the resource that matches both type and ID
    const found = entries.find((resource: any) => {
      // Handle bundle entries with .resource property
      const actualResource = resource.resource || resource;

      return actualResource.resourceType === resourceType && actualResource.id === resourceId;
    });

    // Return the actual resource (unwrap if it was a bundle entry)
    const res = found ? found.resource || found : null;
    if (res && isEnteredInError(res)) return null;
    return res;
  } catch {
    return null;
  }
}

export function renderResolvedResourceSummary(res: any) {
  if (!res) return '-';
  const codeObj = res.code || res.type || res.category || res.valueCodeableConcept || null;
  const coding = (codeObj?.coding && Array.isArray(codeObj.coding) && codeObj.coding[0]) || null;
  const code = coding?.code || codeObj?.coding?.[0]?.code || codeObj?.code || null;
  const display = coding?.display || codeObj?.text || res.display || res.description || null;
  const value =
    res.valueQuantity?.value !== undefined
      ? `${res.valueQuantity.value} ${res.valueQuantity.unit || ''}`
      : res.valueString ||
        res.valueCodeableConcept?.text ||
        (Array.isArray(res.item) ? res.item.map((it: any) => it.display).join(', ') : null) ||
        null;

  const parts: string[] = [];
  if (code) parts.push(String(code));
  if (display) parts.push(String(display));
  if (value) parts.push(String(value));

  if (parts.length === 0) return `${res.resourceType || 'Resource'}${res.id ? ` / ${res.id}` : ''}`;
  return parts.join(' • ');
}

export function mapServiceRequests(entries: any[]) {
  return getResourcesByType(entries, 'ServiceRequest').map((sr: any) => ({
    id: sr.id,
    code: sr.code?.coding?.[0]?.display || sr.code?.text,
    status: sr.status,
    authoredOn: sr.authoredOn,
    intent: sr.intent,
    subject: sr.subject?.reference || sr.subject?.display,
    raw: sr,
  }));
}

export function srIsImaging(sr: any) {
  if (!sr) return false;
  const codeStr = (sr.code || '').toString().toLowerCase();
  const catCode = (
    sr.raw?.category?.[0]?.coding?.[0]?.code ||
    sr.category?.[0]?.coding?.[0]?.code ||
    ''
  )?.toString();
  const catDisplay = (
    sr.raw?.category?.[0]?.coding?.[0]?.display ||
    sr.category?.[0]?.coding?.[0]?.display ||
    ''
  )
    ?.toString()
    .toLowerCase();

  return (
    codeStr.includes('x-ray') ||
    codeStr.includes('radiologi') ||
    codeStr.includes('imaging') ||
    catDisplay.includes('x-ray') ||
    catDisplay.includes('radiologi') ||
    catDisplay.includes('imaging') ||
    catCode === '363679005'
  );
}

export function getDpjpFromEncounter(
  encounter: any
): { display?: string; reference?: string } | null {
  if (!encounter || !Array.isArray(encounter.participant)) {
    return null;
  }

  const atndParticipant = encounter.participant.find((participant: any) => {
    if (!Array.isArray(participant.type)) {
      return false;
    }

    return participant.type.some((type: any) => {
      if (!Array.isArray(type.coding)) {
        return false;
      }
      return type.coding.some((coding: any) => coding.code === 'ATND');
    });
  });

  if (!atndParticipant || !atndParticipant.individual) {
    return null;
  }

  return {
    display: atndParticipant.individual.display,
    reference: atndParticipant.individual.reference,
  };
}

/** HL7 v3 ActCode — inpatient encounter */
const V3_ACT_CODE_INPATIENT = 'IMP';

function codingImpliesInpatient(coding: any): boolean {
  if (!coding || typeof coding !== 'object') {
    return false;
  }
  const code = String(coding.code || '').toUpperCase();
  const display = String(coding.display || '').toLowerCase();
  if (code === V3_ACT_CODE_INPATIENT) {
    return true;
  }
  if (display.includes('inpatient') || display.includes('rawat inap')) {
    return true;
  }
  return false;
}

/** Encounter.class as Coding or CodeableConcept.coding[]. */
function encounterClassValueImpliesInpatient(encClass: any): boolean {
  if (!encClass || typeof encClass !== 'object') {
    return false;
  }
  if (codingImpliesInpatient(encClass)) {
    return true;
  }
  const classCodings = encClass.coding;
  return Array.isArray(classCodings) && classCodings.some(codingImpliesInpatient);
}

/**
 * True when the encounter is an inpatient visit (SPRI / rawat inap context).
 * Uses FHIR Encounter.class and Encounter.classHistory[].class (Coding or CodeableConcept.coding)
 * — typically v3-ActCode IMP.
 */
export function isInpatientEncounter(encounter: any): boolean {
  if (!encounter || encounter.resourceType === 'Bundle') {
    return false;
  }
  if (encounterClassValueImpliesInpatient(encounter.class)) {
    return true;
  }
  if (Array.isArray(encounter.classHistory)) {
    return encounter.classHistory.some((h: any) => encounterClassValueImpliesInpatient(h?.class));
  }
  return false;
}

export function isEmergencyEncounter(encounter: any): boolean {
  if (!encounter || encounter.resourceType === 'Bundle') {
    return false;
  }
  const codingImpliesEmergency = (coding: any): boolean => {
    if (!coding || typeof coding !== 'object') return false;
    const code = String(coding.code || '').toUpperCase();
    const display = String(coding.display || '').toLowerCase();
    return (
      code === 'EMER' ||
      code === 'EMERGENCY' ||
      display.includes('emergency') ||
      display.includes('gawat darurat')
    );
  };
  const valImpliesEmergency = (encClass: any): boolean => {
    if (!encClass || typeof encClass !== 'object') return false;
    if (codingImpliesEmergency(encClass)) return true;
    const codings = encClass.coding;
    return Array.isArray(codings) && codings.some(codingImpliesEmergency);
  };

  if (valImpliesEmergency(encounter.class)) {
    return true;
  }
  if (Array.isArray(encounter.classHistory)) {
    return encounter.classHistory.some((h: any) => valImpliesEmergency(h?.class));
  }
  return false;
}

/**
 * Gets a Practitioner's or Patient's name from a reference by looking it up in bundle entries.
 * Handles both string references (e.g., "Practitioner/123" or "Patient/456") and FHIRReference objects.
 *
 * @param reference - The Practitioner or Patient reference (string or object with reference property)
 * @param bundleEntries - Array of bundle entries, resources, or a bundle object with entry array
 * Resolution order: reference.display (if set) → Practitioner/Patient resource in bundle → reference id.
 *
 * @example
 * const name = getPractitionerName("Practitioner/123", bundleEntries);
 * // Returns: "Dr. John Doe"
 *
 * @example
 * const name = getPractitionerName("Patient/456", bundleEntries);
 * // Returns: "Jane Smith"
 *
 * @example
 * const name = getPractitionerName({ reference: "Practitioner/123" }, bundleEntries);
 * // Returns: "Dr. John Doe"
 */
export function getPractitionerName(
  reference: string | { reference?: string; display?: string } | null | undefined,
  bundleEntries: any = []
): string | null {
  if (!reference) return null;

  // Extract reference string from object or use string directly
  let refString: string | null = null;
  let displayFallback: string | null = null;

  if (typeof reference === 'string') {
    refString = reference;
  } else {
    refString = reference.reference || null;
    displayFallback = reference.display?.trim() || null;
  }

  // Prefer explicit display on the reference (authoring-time label, e.g. "dr. Name, Sp.OG")
  if (displayFallback) {
    return displayFallback;
  }

  if (!refString) return null;

  // Function to get the ID part from reference (e.g. "Practitioner/N10000001" -> "N10000001")
  const getRefId = (ref: string) => {
    const parts = ref.split('/');
    return parts.length > 1 ? parts.pop() || ref : ref;
  };

  // If reference doesn't start with "Practitioner/" or "Patient/",
  // still try to get something useful out of it if it looks like a reference
  if (!refString.startsWith('Practitioner/') && !refString.startsWith('Patient/')) {
    return displayFallback || getRefId(refString);
  }

  // Look up the Practitioner or Patient resource from bundle entries
  const resource = lookupRefResource(refString, bundleEntries);

  if (
    !resource ||
    (resource.resourceType !== 'Practitioner' && resource.resourceType !== 'Patient')
  ) {
    // If not found in bundle, use display if available, otherwise use the ID part of reference
    return displayFallback || getRefId(refString);
  }

  // Extract name from Practitioner or Patient resource
  if (!resource.name || !Array.isArray(resource.name) || resource.name.length === 0) {
    return displayFallback || getRefId(refString);
  }

  // Use the first name entry (typically the official name)
  const name = resource.name[0];

  // Priority 1: Use name.text if available (formatted name)
  if (name.text) {
    return name.text;
  }

  // Priority 2: Construct name from parts
  const nameParts: string[] = [];

  if (name.prefix && Array.isArray(name.prefix) && name.prefix.length > 0) {
    nameParts.push(...name.prefix);
  } else if (name.prefix) {
    nameParts.push(name.prefix);
  }

  if (name.given && Array.isArray(name.given) && name.given.length > 0) {
    nameParts.push(...name.given);
  } else if (name.given) {
    nameParts.push(name.given);
  }

  if (name.family) {
    nameParts.push(name.family);
  }

  if (name.suffix && Array.isArray(name.suffix) && name.suffix.length > 0) {
    nameParts.push(...name.suffix);
  } else if (name.suffix) {
    nameParts.push(name.suffix);
  }

  if (nameParts.length > 0) {
    return nameParts.join(' ');
  }

  // Final fallback
  return displayFallback || getRefId(refString);
}

export function getResourcesByTypeAndCode(
  entriesOrEnc: any,
  resourceType: string,
  code?: string,
  system?: string,
  categoryCode?: string,
  categorySystem?: string
): any[] {
  const resources = getResourcesByType(entriesOrEnc, resourceType);

  if (!code && !categoryCode) {
    return resources;
  }

  return resources.filter((resource: any) => {
    // Check code match
    if (code && system) {
      const codeMatch = resource.code?.coding?.some(
        (coding: any) => coding.code === code && isSameCodingSystem(coding.system, system)
      );
      if (codeMatch) return true;
    }

    // Check category match
    if (categoryCode && categorySystem) {
      const categoryMatch = resource.category?.some((cat: any) =>
        cat.coding?.some(
          (coding: any) => coding.code === categoryCode && coding.system === categorySystem
        )
      );
      if (categoryMatch) return true;
    }

    // If only code is provided without system, do a loose match
    if (code && !system) {
      const codeMatch = resource.code?.coding?.some((coding: any) => coding.code === code);
      if (codeMatch) return true;
    }

    return false;
  });
}

export function extractEncounterLocations(encounter: FHIREncounter): EncounterLocation[] {
  if (!encounter || !Array.isArray(encounter.location) || encounter.location.length === 0) {
    return [];
  }

  const SERVICE_CLASS_OUTPATIENT_SYSTEM =
    'http://terminology.kemkes.go.id/CodeSystem/locationServiceClass-Outpatient';
  const SERVICE_CLASS_INPATIENT_SYSTEM =
    'http://terminology.kemkes.go.id/CodeSystem/locationServiceClass-Inpatient';
  const UPGRADE_CLASS_SYSTEM = 'http://terminology.kemkes.go.id/CodeSystem/locationUpgradeClass';
  const SERVICE_CLASS_EXTENSION_URL =
    'https://fhir.kemkes.go.id/r4/StructureDefinition/ServiceClass';

  type EncounterLocationItem = NonNullable<FHIREncounter['location']>[number];
  type LocationExtension = NonNullable<EncounterLocationItem['extension']>[number];
  type NestedExtension = NonNullable<LocationExtension['extension']>[number];

  return encounter.location
    .filter((loc: EncounterLocationItem) => loc.location) // Only include locations with a location reference
    .map((loc: EncounterLocationItem) => {
      const result: EncounterLocation = {
        location: loc.location!,
        period: loc.period,
      };

      // Find the ServiceClass extension
      const serviceClassExtension = loc.extension?.find(
        (ext: LocationExtension) => ext.url === SERVICE_CLASS_EXTENSION_URL
      );

      if (serviceClassExtension?.extension) {
        // Find serviceClass from nested extension with url "value"
        const valueExtension = serviceClassExtension.extension.find(
          (ext: NestedExtension) => ext.url === 'value'
        );
        if (valueExtension?.valueCodeableConcept?.coding) {
          const serviceClassCoding = valueExtension.valueCodeableConcept.coding.find(
            (coding: FHIRCoding) =>
              coding.system === SERVICE_CLASS_OUTPATIENT_SYSTEM ||
              coding.system === SERVICE_CLASS_INPATIENT_SYSTEM
          );
          if (serviceClassCoding) {
            result.serviceClass = serviceClassCoding;
          }
        }

        // Find upgradeClassIndicator from nested extension with url "upgradeClassIndicator"
        const upgradeExtension = serviceClassExtension.extension.find(
          (ext: NestedExtension) => ext.url === 'upgradeClassIndicator'
        );
        if (upgradeExtension?.valueCodeableConcept?.coding) {
          const upgradeCoding = upgradeExtension.valueCodeableConcept.coding.find(
            (coding: FHIRCoding) => coding.system === UPGRADE_CLASS_SYSTEM
          );
          if (upgradeCoding) {
            result.upgradeClassIndicator = upgradeCoding;
          }
        }
      }

      return result;
    });
}

/**
 * Compares two coding system URIs ignoring http/https scheme, case and a trailing slash,
 * since SATUSEHAT payloads mix `http://loinc.org` and `https://loinc.org`.
 */
function isSameCodingSystem(a?: string, b?: string): boolean {
  if (!a || !b) return false;
  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/+$/, '');
  return normalize(a) === normalize(b);
}

/**
 * Finds all reference entries from sections within a Composition that match the given code and system.
 * Recursively searches through all sections (including nested sections) to find matches.
 *
 * @param composition - The Composition resource or any object with a `section` array
 * @param code - The code to match against section.code.coding[].code
 * @param system - The system to match against section.code.coding[].system
 * @returns Array of reference strings from matching sections' entry arrays
 *
 * @example
 * const references = findSectionReferences(composition, '10154-3', 'http://loinc.org');
 * // Returns: ['Condition/00000000-0000-4000-8000-000000000007']
 */
export function findSectionReferences(composition: any, code: string, system: string): string[] {
  if (!composition || !code || !system) {
    return [];
  }

  const references: string[] = [];

  const collectAllReferences = (sec: any) => {
    if (Array.isArray(sec.entry)) {
      sec.entry.forEach((entry: any) => {
        if (entry.reference) {
          references.push(entry.reference);
        }
      });
    }
    if (Array.isArray(sec.section)) {
      sec.section.forEach((nested: any) => {
        collectAllReferences(nested);
      });
    }
  };

  const searchSections = (sections: any[] = []) => {
    if (!Array.isArray(sections)) {
      return;
    }

    sections.forEach((section) => {
      // Check if this section matches the code and system
      const codeableConcept = section.code;
      if (codeableConcept?.coding && Array.isArray(codeableConcept.coding)) {
        const matches = codeableConcept.coding.some(
          (coding: any) => coding.code === code && isSameCodingSystem(coding.system, system)
        );

        if (matches) {
          collectAllReferences(section);
          return; // Avoid duplicate collection if matched
        }
      }

      // Recursively search nested sections if this section didn't match
      if (Array.isArray(section.section)) {
        searchSections(section.section);
      }
    });
  };

  // Start searching from the composition's root sections
  if (Array.isArray(composition.section)) {
    searchSections(composition.section);
  }

  return references;
}

/**
 * Whether the observation carries a non-empty `component` array (panel / multi-component).
 * Independent of formatted value extraction; use with {@link getObservationValue} as needed.
 */
export function observationHasComponent(observation: any): boolean {
  if (!observation) {
    return false;
  }
  return Array.isArray(observation.component) && observation.component.length > 0;
}

/** HL7 v3-ObservationInterpretation codes treated as abnormal for UI highlighting. */
const ABNORMAL_INTERPRETATION_CODES = new Set([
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
]);

/** HL7 v3-ObservationInterpretation codes treated as normal (never highlighted). */
const NORMAL_INTERPRETATION_CODES = new Set(['N', 'NEG', 'ND', 'NR']);

const ABNORMAL_INTERPRETATION_TEXT_PATTERN =
  /\b(abnormal|anomali|high|low|critical|kritis|tinggi|rendah|positive|positif)\b/i;

/**
 * Returns true when a FHIR Observation.interpretation CodeableConcept (or its
 * display/text) indicates an abnormal / anomalous result that should be
 * highlighted in the EMR observation table.
 *
 * Prefers HL7 v3-ObservationInterpretation codes; falls back to display/text
 * matching when the code is missing or unrecognized.
 */
export function isAbnormalObservationInterpretation(
  interpretation:
    | { coding?: Array<{ code?: string; display?: string }>; text?: string }
    | string
    | null
    | undefined
): boolean {
  if (interpretation == null) return false;

  if (typeof interpretation === 'string') {
    const trimmed = interpretation.trim();
    if (!trimmed || trimmed === '-') return false;
    const upper = trimmed.toUpperCase();
    if (NORMAL_INTERPRETATION_CODES.has(upper)) return false;
    if (ABNORMAL_INTERPRETATION_CODES.has(upper)) return true;
    return ABNORMAL_INTERPRETATION_TEXT_PATTERN.test(trimmed);
  }

  const firstCoding = Array.isArray(interpretation.coding) ? interpretation.coding[0] : undefined;
  const code = typeof firstCoding?.code === 'string' ? firstCoding.code.trim().toUpperCase() : '';

  if (code) {
    if (NORMAL_INTERPRETATION_CODES.has(code)) return false;
    if (ABNORMAL_INTERPRETATION_CODES.has(code)) return true;
  }

  const displayCandidates = [
    typeof firstCoding?.display === 'string' ? firstCoding.display : '',
    typeof interpretation.text === 'string' ? interpretation.text : '',
  ];

  for (const text of displayCandidates) {
    const trimmed = text.trim();
    if (!trimmed || trimmed === '-') continue;
    const upper = trimmed.toUpperCase();
    if (NORMAL_INTERPRETATION_CODES.has(upper)) return false;
    if (ABNORMAL_INTERPRETATION_CODES.has(upper)) return true;
    if (ABNORMAL_INTERPRETATION_TEXT_PATTERN.test(trimmed)) return true;
  }

  return false;
}

type CodingLike = {
  display?: unknown;
  code?: unknown;
  text?: unknown;
  coding?: unknown;
};

/**
 * Safe display string for a FHIR Coding or CodeableConcept.
 * Always returns a string so the result can be rendered as a React child.
 *
 * SATUSEHAT sometimes sends Encounter.class as CodeableConcept (`{ coding: [...] }`)
 * instead of Coding (`{ code, display, system }`). Condition.stage.summary is always
 * a CodeableConcept. Rendering those objects directly crashes React.
 */
export function getCodeableConceptDisplay(value: unknown, fallback = ''): string {
  if (value == null) return fallback;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    const asString = String(value).trim();
    return asString || fallback;
  }
  if (typeof value !== 'object') return fallback;

  const obj = value as CodingLike;
  if (typeof obj.text === 'string' && obj.text.trim()) return obj.text.trim();

  const firstCoding = Array.isArray(obj.coding) ? obj.coding[0] : undefined;
  if (firstCoding && typeof firstCoding === 'object') {
    const coding = firstCoding as CodingLike;
    if (typeof coding.display === 'string' && coding.display.trim()) return coding.display.trim();
    if (typeof coding.code === 'string' && coding.code.trim()) return coding.code.trim();
  }

  if (typeof obj.display === 'string' && obj.display.trim()) return obj.display.trim();
  if (typeof obj.code === 'string' && obj.code.trim()) return obj.code.trim();
  return fallback;
}

/**
 * Whether the observation (or component) is valued only as `valueString` —
 * i.e. `valueString` is present and no higher-priority FHIR value would be
 * chosen by {@link getObservationValue} (`valueQuantity`, `valueCodeableConcept`).
 * Used by the EMR observation table to expand the NILAI column for narrative text.
 */
export function isObservationValueStringOnly(observation: any): boolean {
  if (!observation) return false;
  if (observation.valueString === undefined || observation.valueString === null) {
    return false;
  }

  // valueQuantity takes priority when it carries a numeric value
  if (observation.valueQuantity !== undefined && observation.valueQuantity !== null) {
    const qty = observation.valueQuantity;
    if (qty.value !== undefined && qty.value !== null) {
      return false;
    }
  }

  // valueCodeableConcept takes priority when it has text or coding
  if (observation.valueCodeableConcept !== undefined && observation.valueCodeableConcept !== null) {
    const cc = observation.valueCodeableConcept;
    if (cc.text) return false;
    if (Array.isArray(cc.coding) && cc.coding.length > 0) return false;
  }

  return true;
}

/**
 * Extracts and formats the value from an Observation resource.
 * Handles all FHIR Observation value types: valueQuantity, valueCodeableConcept, valueString,
 * valueBoolean, valueInteger, valueRange, valueRatio, valueTime, valueDateTime, valuePeriod.
 *
 * @param observation - The Observation resource
 * @returns Formatted string representation of the value, or empty string if no value is present
 *
 * @example
 * const value = getObservationValue(observation);
 * // Returns: "120 mmHg" for valueQuantity
 * // Returns: "Yes" for valueBoolean
 * // Returns: "10 - 20 mg/dL" for valueRange
 */
export function getObservationValue(observation: any): string {
  if (!observation) return '';

  // valueQuantity: { value: number, unit?: string, system?: string, code?: string }
  if (observation.valueQuantity !== undefined && observation.valueQuantity !== null) {
    const qty = observation.valueQuantity;
    if (qty.value !== undefined && qty.value !== null) {
      return `${qty.value}${qty.unit ? ` ${qty.unit}` : ''}`;
    }
  }

  // valueCodeableConcept: { coding?: Array, text?: string }
  if (observation.valueCodeableConcept !== undefined && observation.valueCodeableConcept !== null) {
    const cc = observation.valueCodeableConcept;
    if (cc.text) return cc.text;
    if (Array.isArray(cc.coding) && cc.coding.length > 0) {
      const firstCoding = cc.coding[0];
      return firstCoding.display || firstCoding.code || '';
    }
  }

  // valueString
  if (observation.valueString !== undefined && observation.valueString !== null) {
    return String(observation.valueString);
  }

  // valueBoolean
  if (observation.valueBoolean !== undefined && observation.valueBoolean !== null) {
    return observation.valueBoolean ? 'Yes' : 'No';
  }

  // valueInteger
  if (observation.valueInteger !== undefined && observation.valueInteger !== null) {
    return String(observation.valueInteger);
  }

  // valueRange: { low?: { value: number, unit?: string }, high?: { value: number, unit?: string } }
  if (observation.valueRange !== undefined && observation.valueRange !== null) {
    const range = observation.valueRange;
    const low = range.low
      ? `${range.low.value ?? ''}${range.low.unit ? ` ${range.low.unit}` : ''}`
      : null;
    const high = range.high
      ? `${range.high.value ?? ''}${range.high.unit ? ` ${range.high.unit}` : ''}`
      : null;
    if (low && high) return `${low} - ${high}`;
    if (low) return `≥ ${low}`;
    if (high) return `≤ ${high}`;
  }

  // valueRatio: { numerator?: { value: number, unit?: string }, denominator?: { value: number, unit?: string } }
  if (observation.valueRatio !== undefined && observation.valueRatio !== null) {
    const ratio = observation.valueRatio;
    const num = ratio.numerator
      ? `${ratio.numerator.value ?? ''}${ratio.numerator.unit ? ` ${ratio.numerator.unit}` : ''}`
      : '';
    const den = ratio.denominator
      ? `${ratio.denominator.value ?? ''}${ratio.denominator.unit ? ` ${ratio.denominator.unit}` : ''}`
      : '';
    if (num && den) return `${num} / ${den}`;
    if (num) return num;
  }

  // valueTime (HH:mm:ss format)
  if (observation.valueTime !== undefined && observation.valueTime !== null) {
    return String(observation.valueTime);
  }

  // valueDateTime
  if (observation.valueDateTime !== undefined && observation.valueDateTime !== null) {
    try {
      const date = new Date(observation.valueDateTime);
      if (!isNaN(date.getTime())) {
        return date.toLocaleString();
      }
    } catch {
      // Fallback to string if parsing fails
    }
    return String(observation.valueDateTime);
  }

  // valuePeriod: { start?: string, end?: string }
  if (observation.valuePeriod !== undefined && observation.valuePeriod !== null) {
    const period = observation.valuePeriod;
    const start = period.start ? new Date(period.start).toLocaleString() : null;
    const end = period.end ? new Date(period.end).toLocaleString() : null;
    if (start && end) return `${start} - ${end}`;
    if (start) return `From ${start}`;
    if (end) return `Until ${end}`;
  }

  // If observation has components, it's a panel
  if (observationHasComponent(observation)) {
    return 'HAS_COMPONENT';
  }

  return '';
}

/**
 * Maps a code system URL to a friendly, human-readable representation.
 * Handles common FHIR code systems and extracts meaningful names from URLs.
 *
 * @param system - The code system URL (e.g., "http://hl7.org/fhir/sid/icd-9-cm")
 * @returns A friendly representation of the code system (e.g., "icd-9-cm")
 *
 * @example
 * getFriendlyCodeSystemName("http://hl7.org/fhir/sid/icd-9-cm")
 * // Returns: "icd-9-cm"
 *
 * @example
 * getFriendlyCodeSystemName("http://snomed.info/sct")
 * // Returns: "SNOMED CT"
 *
 * @example
 * getFriendlyCodeSystemName("http://loinc.org")
 * // Returns: "LOINC"
 */
export function getFriendlyCodeSystemName(system?: string | null): string {
  if (!system) return '';

  // Normalize the system string
  const normalized = system.trim().toLowerCase();

  // Common code system mappings
  const systemMap: Record<string, string> = {
    // SNOMED CT
    'http://snomed.info/sct': 'SNOMED CT',
    'http://www.snomed.org': 'SNOMED CT',

    // LOINC
    'http://loinc.org': 'LOINC',
    'http://loinc.org/rdf': 'LOINC',

    // ICD systems (various formats - non-HL7)
    'http://www.icd10data.com/icd10pcs': 'ICD-10-PCS',
    'http://www.icd10data.com/icd10cm': 'ICD-10-CM',

    // RxNorm
    'http://www.nlm.nih.gov/research/umls/rxnorm': 'RxNorm',
    'http://rxnav.nlm.nih.gov/REST/Ndfrt': 'RxNorm',

    // CPT
    'http://www.ama-assn.org/go/cpt': 'CPT',
    'http://www.ama-assn.org/go/cpt4': 'CPT-4',

    // HCPCS
    'https://www.cms.gov/Medicare/Coding/HCPCSReleaseCodeSets': 'HCPCS',
    'http://www.cms.gov/Medicare/Coding/HCPCSReleaseCodeSets': 'HCPCS',

    // NCI
    'http://ncimeta.nci.nih.gov': 'NCI',
    'http://ncit.nci.nih.gov': 'NCI',

    // UNII
    'http://fdasis.nlm.nih.gov': 'UNII',

    // ISO
    'urn:iso:std:iso:3166': 'ISO 3166',
    'urn:iso:std:iso:4217': 'ISO 4217',

    // Kemkes Indonesia systems
    'http://terminology.kemkes.go.id/codesystem/icd-10': 'ICD-10',
    'http://terminology.kemkes.go.id/codesystem/kfa': 'KFA',
    'http://terminology.kemkes.go.id/codesystem/kptl': 'KPTL',
  };

  // Check if we have a direct mapping
  if (systemMap[normalized]) {
    return systemMap[normalized];
  }

  // Pattern: All HL7 systems (http://hl7.org/* or http://terminology.hl7.org/*)
  if (normalized.includes('hl7.org')) {
    // Pattern: http://hl7.org/fhir/sid/{name}
    const hl7SidMatch = normalized.match(/http:\/\/hl7\.org\/fhir\/sid\/(.+)/);
    if (hl7SidMatch && hl7SidMatch[1]) {
      return hl7SidMatch[1].toUpperCase().replace(/-/g, '-');
    }

    // Pattern: http://hl7.org/fhir/{name}
    const hl7FhirMatch = normalized.match(/http:\/\/hl7\.org\/fhir\/(.+)/);
    if (hl7FhirMatch && hl7FhirMatch[1]) {
      const name = hl7FhirMatch[1].replace(/-/g, ' ').replace(/\//g, ' ');
      return name
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }

    // Pattern: http://terminology.hl7.org/CodeSystem/{name}
    const hl7TermMatch = normalized.match(/http:\/\/terminology\.hl7\.org\/CodeSystem\/(.+)/);
    if (hl7TermMatch && hl7TermMatch[1]) {
      const name = hl7TermMatch[1].replace(/^v\d+-/, '').replace(/-/g, ' ');
      return name
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }

    // Generic HL7 pattern: extract from path
    const hl7GenericMatch = normalized.match(/http:\/\/[^/]*hl7\.org[^/]*\/(.+)/);
    if (hl7GenericMatch && hl7GenericMatch[1]) {
      const name = hl7GenericMatch[1].split('/').pop() || hl7GenericMatch[1];
      return name.replace(/-/g, ' ').replace(/_/g, ' ').toUpperCase();
    }

    // Fallback for any HL7 system
    return 'HL7';
  }

  // Pattern: http://terminology.kemkes.go.id/CodeSystem/{name} or /codesystem/{name}
  const kemkesMatch = normalized.match(
    /http:\/\/terminology\.kemkes\.go\.id\/(?:code|Code)System\/(.+)/
  );
  if (kemkesMatch && kemkesMatch[1]) {
    return kemkesMatch[1].toUpperCase();
  }

  // Extract domain name from URL
  try {
    const url = new URL(system);
    const hostname = url.hostname;

    // Remove common prefixes
    let friendly = hostname
      .replace(/^www\./, '')
      .replace(/\.org$/, '')
      .replace(/\.com$/, '')
      .replace(/\.gov$/, '')
      .replace(/\.edu$/, '')
      .replace(/\.net$/, '')
      .replace(/\.info$/, '');

    // If we have a path segment that looks like a code system name, use it
    const pathSegments = url.pathname.split('/').filter(Boolean);
    if (pathSegments.length > 0) {
      const lastSegment = pathSegments[pathSegments.length - 1];
      // If the last segment looks like a code system identifier, use it
      if (lastSegment && !lastSegment.includes('.') && lastSegment.length < 50) {
        friendly = lastSegment.toUpperCase();
      }
    }

    // Capitalize appropriately
    if (friendly.length > 0) {
      return friendly.toUpperCase();
    }
  } catch {
    // If URL parsing fails, try to extract from string
  }

  // Fallback: return the original system if we can't parse it
  return system;
}

/**
 * Finds the first section in a FHIR Composition that matches the given code and system.
 * Recursively searches top-level and nested sections (e.g. "Anamnesis" → "Keluhan Utama").
 *
 * @param composition - The Composition resource or any object with a `section` array
 * @param code - The code to match against section.code.coding[].code (e.g. "10154-3", "8716-3")
 * @param system - The system to match against section.code.coding[].system (e.g. "http://loinc.org")
 * @returns The matching section object, or null if not found
 *
 * @example
 * const composition = { resourceType: 'Composition', section: [...] };
 * const section = findSectionObject(composition, '10154-3', 'http://loinc.org');
 * // Returns: { code: { coding: [...] }, entry: [...], title: 'Keluhan Utama' }
 */
export function findSectionObject(
  composition: { section?: FHIRCompositionSection[] } | null | undefined,
  code: string,
  system: string
): FHIRCompositionSection | null {
  if (!composition || !code || !system) {
    return null;
  }

  const searchSections = (
    sections: FHIRCompositionSection[] = []
  ): FHIRCompositionSection | null => {
    if (!Array.isArray(sections)) {
      return null;
    }

    for (const section of sections) {
      const codeableConcept = section.code;
      if (codeableConcept?.coding && Array.isArray(codeableConcept.coding)) {
        const matches = codeableConcept.coding.some(
          (c: { code?: string; system?: string }) =>
            c.code === code && isSameCodingSystem(c.system, system)
        );
        if (matches) {
          return section;
        }
      }

      if (Array.isArray(section.section)) {
        const found = searchSections(section.section);
        if (found) return found;
      }
    }

    return null;
  };

  if (Array.isArray(composition.section)) {
    return searchSections(composition.section);
  }

  return null;
}

export function isObservationVitalSign(observation: any): boolean {
  if (!observation) return false;
  const category = observation.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';
  const catSystem = (category?.coding?.[0]?.system || '').toLowerCase();
  const codeDisplay = (
    observation.code?.coding?.[0]?.display ||
    observation.code?.text ||
    ''
  ).toLowerCase();
  const codeCode = (observation.code?.coding?.[0]?.code || '').toLowerCase();

  const vitalSignTerms = [
    'blood pressure',
    'systolic',
    'diastolic',
    'heart rate',
    'pulse',
    'temperature',
    'respiratory rate',
    'oxygen saturation',
    'sp02',
    'tanda vital',
    'tekanan darah',
    'nadi',
    'suhu',
    'pernapasan',
    'apgar',
    'weight',
    'height',
    'bmi',
    'body temperature',
    'body weight',
    'body height',
    'body surface area',
  ];

  return (
    catCode === 'vital-signs' ||
    (catSystem.includes('observation-category') && catCode === 'vital-signs') ||
    vitalSignTerms.some((term) => codeDisplay.includes(term)) ||
    codeCode.startsWith('85354') ||
    codeCode.startsWith('8867') ||
    codeCode.startsWith('9279') ||
    codeCode.startsWith('8310') ||
    codeCode.startsWith('59408')
  );
}

/**
 * Extracts CoverageEligibilityResponse resource from resources/bundle.
 */
export function extractCoverageEligibilityResponse(resources: any): any | undefined {
  if (!resources) return undefined;
  if (Array.isArray(resources)) {
    // Check if the array itself contains resources directly
    const directResponses = getResourcesByType(resources, 'CoverageEligibilityResponse');
    if (directResponses && directResponses.length > 0) return directResponses[0];

    // Otherwise check each item in the array (e.g., array of encounter bundles)
    for (const item of resources) {
      const itemResponses = getResourcesByType(item, 'CoverageEligibilityResponse');
      if (itemResponses && itemResponses.length > 0) {
        return itemResponses[0];
      }
    }
    return undefined;
  }
  const responses = getResourcesByType(resources, 'CoverageEligibilityResponse');
  return responses && responses.length > 0 ? responses[0] : undefined;
}

/**
 * Extracts SEP number from CoverageEligibilityResponse resource.
 * Checks for identifier with 'claim-number' system or use 'official' or first identifier with value.
 */
export function extractSepFromCoverageEligibilityResponse(covEligRes: any): string | undefined {
  if (!covEligRes) return undefined;
  const identifiers = covEligRes.identifier;
  if (!Array.isArray(identifiers) || identifiers.length === 0) return undefined;

  // 1. Look for identifier with claim-number system or official use
  const claimNumId = identifiers.find(
    (id: any) =>
      id?.system?.includes('claim-number') ||
      id?.use === 'official' ||
      id?.type?.coding?.some((c: any) => c?.code === 'NIIP')
  );
  if (claimNumId?.value) return claimNumId.value;

  // 2. Fallback to first non-creator identifier with value
  const otherId = identifiers.find((id: any) => id?.value && !id?.system?.includes('/creator'));
  return otherId?.value;
}

/**
 * Extracts participant number (No. Peserta BPJS) from CoverageEligibilityResponse.
 * Checks contained Coverage subscriberId or identifier.
 */
export function extractParticipantNoFromCoverageEligibilityResponse(
  covEligRes: any
): string | undefined {
  if (!covEligRes) return undefined;
  const contained = covEligRes.contained;
  if (Array.isArray(contained)) {
    const coverage = contained.find((c: any) => c?.resourceType === 'Coverage');
    if (coverage?.subscriberId && coverage.subscriberId !== '-') {
      return coverage.subscriberId;
    }
    const covIdentifier = coverage?.identifier?.find((id: any) => id?.value);
    if (covIdentifier?.value && covIdentifier.value !== '-') {
      return covIdentifier.value;
    }
  }
  return undefined;
}

/** SNOMED CT code for Triage index (assessment scale). */
export const TRIAGE_INDEX_CODE = '273887006';

/**
 * SNOMED CT color codes used as triage acuity values (CTAS-style levels 1–5).
 * Level 1 = Red, 2 = Orange, 3 = Yellow, 4 = Green, 5 = Blue.
 */
export const TRIAGE_LEVEL_BY_SNOMED_CODE: Record<string, 1 | 2 | 3 | 4 | 5> = {
  '371240000': 1, // Red color
  '371242008': 2, // Orange color
  '371244009': 3, // Yellow color
  '371246006': 4, // Green color
  '405738005': 5, // Blue color
};

/** Border accent colors for triage levels 1–5. */
export const TRIAGE_LEVEL_BORDER_COLOR: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: '#d32f2f', // Merah
  2: '#ed6c02', // Oranye
  3: '#f9a825', // Kuning
  4: '#2e7d32', // Hijau
  5: '#0288d1', // Biru
};

export type TriageLevel = 1 | 2 | 3 | 4 | 5;

/**
 * Returns true when the resource is an Observation for Triage index (SNOMED 273887006).
 */
export function isTriageIndexObservation(resource: any): boolean {
  if (!resource || resource.resourceType !== 'Observation') return false;
  const coding = resource.code?.coding;
  if (!Array.isArray(coding)) return false;
  return coding.some((c: { code?: string }) => c?.code === TRIAGE_INDEX_CODE);
}

export type TriageValueCoding = {
  code: string;
  display: string;
  system: string;
};

/**
 * Returns the first valueCodeableConcept coding whose SNOMED code maps to a
 * triage color level. Used for INTERPRETASI display (display + code chip).
 */
export function getTriageValueCoding(resource: any): TriageValueCoding | null {
  if (!isTriageIndexObservation(resource)) return null;

  const codings = resource.valueCodeableConcept?.coding;
  if (!Array.isArray(codings)) return null;

  for (const coding of codings) {
    const code = coding?.code;
    if (typeof code === 'string' && code in TRIAGE_LEVEL_BY_SNOMED_CODE) {
      return {
        code,
        display: typeof coding?.display === 'string' ? coding.display : '',
        system: typeof coding?.system === 'string' ? coding.system : '',
      };
    }
  }

  return null;
}

/**
 * Resolves triage acuity level (1–5) from an Observation's valueCodeableConcept.
 * Prefers SNOMED color codes; falls back to "Level N" text in display/text fields.
 */
export function getTriageLevel(resource: any): TriageLevel | null {
  if (!isTriageIndexObservation(resource)) return null;

  const colorCoding = getTriageValueCoding(resource);
  if (colorCoding) {
    return TRIAGE_LEVEL_BY_SNOMED_CODE[colorCoding.code];
  }

  const cc = resource.valueCodeableConcept;
  if (!cc) return null;

  const codings = Array.isArray(cc.coding) ? cc.coding : [];
  const textCandidates = [
    typeof cc.text === 'string' ? cc.text : '',
    ...codings.map((c: { display?: string }) => (typeof c?.display === 'string' ? c.display : '')),
  ];
  for (const text of textCandidates) {
    const match = text.match(/level\s*([1-5])/i);
    if (match) {
      return Number(match[1]) as TriageLevel;
    }
  }

  return null;
}

/**
 * Returns the left-border accent color for a triage Observation, or null when
 * the resource is not a triage index Observation / level cannot be resolved.
 */
export function getTriageBorderColor(resource: any): string | null {
  const level = getTriageLevel(resource);
  if (level == null) return null;
  return TRIAGE_LEVEL_BORDER_COLOR[level];
}
