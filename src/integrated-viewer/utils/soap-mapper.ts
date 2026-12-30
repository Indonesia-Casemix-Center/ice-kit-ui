/**
 * SOAP ↔ FHIR Mapping Rules
 *
 * This file contains operational definitions for categorizing FHIR R4 resources
 * into SOAP sections (Subjective, Objective, Assessment, Plan).
 *
 * These mappings serve as the single source of truth for how FHIR resources
 * appear in the UI.
 */

import {
  KEMKES_SPRI_REQUEST_CODE,
  KEMKES_TERMINOLOGY_SYSTEM,
  CLINICAL_IMPRESSION_ASSESSMENT_CODE,
  KEMKES_SURAT_PENGANTAR_RUJUKAN_OBSERVATION_CODE,
} from '~/shared/constants/terminology';

import { isEnteredInError } from './fhir-helpers';

/**
 * SOAP Section Types
 */
export type SOAPSection = 'S' | 'O' | 'A' | 'P';

/**
 * Resource categorization result
 */
export type CategorizedResource = {
  section: SOAPSection;
  subsection: string;
  resource: any;
  reason: string; // Explanation for categorization decision
  /** Display / sort order within a subsection (lower first). */
  order: number;
};

/**
 * ============================================================================
 * OPERATIONAL DEFINITIONS FOR FHIR RESOURCE CATEGORIZATION
 * ============================================================================
 */

/**
 * S - SUBJECTIVE
 * Information provided by the patient or their representative
 */

/**
 * Chief Complaints → Condition
 * Operational Definition:
 * - Condition resources where:
 *   - category contains code "complaint" or display contains "chief complaint"
 *   - OR code.coding contains SNOMED codes for complaints (e.g., 422587007, 409073007)
 *   - OR meta.tag contains "chief-complaint"
 *   - OR context indicates it's a presenting complaint (onsetDateTime is recent relative to encounter)
 */
function isChiefComplaint(condition: any): boolean {
  const category = condition.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';
  const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();
  const codeDisplay = (condition.code?.coding?.[0]?.display || '').toLowerCase();
  const tags = condition.meta?.tag || [];
  const hasComplaintTag = tags.some(
    (t: any) =>
      (t.code || '').toLowerCase() === 'chief-complaint' ||
      (t.display || '').toLowerCase().includes('complaint')
  );

  return (
    catCode === 'complaint' ||
    catDisplay.includes('complaint') ||
    codeDisplay.includes('chief complaint') ||
    codeDisplay.includes('keluhan utama') ||
    hasComplaintTag
  );
}

/**
 * History of Present Illness (HPI) → ClinicalImpression
 * Operational Definition:
 * - ClinicalImpression resources where:
 *   - description or summary contains HPI-related narrative
 *   - OR code.coding contains SNOMED codes for HPI (e.g., 422843007)
 *   - OR meta.tag contains "hpi" or "history-of-present-illness"
 *   - OR context indicates it's a clinical impression related to current illness
 */
function isHPI(clinicalImpression: any): boolean {
  const description = (
    clinicalImpression.description ||
    clinicalImpression.summary ||
    ''
  ).toLowerCase();
  const codeDisplay = (clinicalImpression.code?.coding?.[0]?.display || '').toLowerCase();
  const tags = clinicalImpression.meta?.tag || [];
  const hasHPITag = tags.some(
    (t: any) =>
      (t.code || '').toLowerCase().includes('hpi') ||
      (t.display || '').toLowerCase().includes('history-of-present-illness')
  );

  return (
    description.includes('history of present illness') ||
    description.includes('hpi') ||
    description.includes('riwayat penyakit sekarang') ||
    codeDisplay.includes('history of present illness') ||
    codeDisplay.includes('history of disorder') ||
    clinicalImpression.code?.coding?.some((c: any) => c.code === '312850006') ||
    hasHPITag
  );
}

/**
 * Past Medical History → Condition, Procedure
 * Operational Definition:
 * - Condition resources where:
 *   - category contains code "problem-list-item" or "encounter-diagnosis" with verificationStatus "confirmed"
 *   - AND onsetDateTime is before the encounter period start
 *   - OR meta.tag contains "past-medical-history" or "pmh"
 * - Procedure resources where:
 *   - performedDateTime or performedPeriod.start is before encounter period start
 *   - OR meta.tag contains "past-procedure" or "surgical-history"
 */
function isPastMedicalHistory(resource: any, encounterStart?: string): boolean {
  if (resource.resourceType === 'Condition') {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || '';
    const tags = resource.meta?.tag || [];
    const hasPMHTag = tags.some(
      (t: any) =>
        (t.code || '').toLowerCase().includes('pmh') ||
        (t.display || '').toLowerCase().includes('past-medical-history')
    );

    const onset = resource.onsetDateTime || resource.onsetPeriod?.start;
    const isBeforeEncounter = encounterStart && onset && new Date(onset) < new Date(encounterStart);

    return (
      (catCode === 'problem-list-item' && isBeforeEncounter) ||
      hasPMHTag ||
      (isBeforeEncounter && resource.verificationStatus?.coding?.[0]?.code === 'confirmed')
    );
  }

  if (resource.resourceType === 'Procedure') {
    const performed = resource.performedDateTime || resource.performedPeriod?.start;
    const isBeforeEncounter =
      encounterStart && performed && new Date(performed) < new Date(encounterStart);
    const tags = resource.meta?.tag || [];
    const hasPastTag = tags.some(
      (t: any) =>
        (t.code || '').toLowerCase().includes('past-procedure') ||
        (t.display || '').toLowerCase().includes('surgical-history')
    );

    return isBeforeEncounter || hasPastTag;
  }

  return false;
}

/**
 * Past Medications / Personal Medication Lists → MedicationStatement
 * Operational Definition:
 * - MedicationStatement resources where:
 *   - status is "active", "completed", or "stopped"
 *   - AND effectivePeriod.start is before encounter period start
 *   - OR meta.tag contains "medication-history" or "past-medication"
 *   - OR category contains code "past" or display contains "history"
 */
function isPastMedication(medicationStatement: any, encounterStart?: string): boolean {
  const effectiveStart =
    medicationStatement.effectivePeriod?.start || medicationStatement.effectiveDateTime;
  const isBeforeEncounter =
    encounterStart && effectiveStart && new Date(effectiveStart) < new Date(encounterStart);
  const category = medicationStatement.category?.coding?.[0]?.code || '';
  const catDisplay = (medicationStatement.category?.coding?.[0]?.display || '').toLowerCase();
  const tags = medicationStatement.meta?.tag || [];
  const hasHistoryTag = tags.some(
    (t: any) =>
      (t.code || '').toLowerCase().includes('medication-history') ||
      (t.display || '').toLowerCase().includes('past-medication')
  );

  return (
    isBeforeEncounter || hasHistoryTag || category === 'past' || catDisplay.includes('history')
  );
}

/**
 * Allergies → AllergyIntolerance
 * Operational Definition:
 * - All AllergyIntolerance resources belong to Subjective section
 * - No additional filtering needed - all allergies are patient-reported
 */
function isAllergy(allergyIntolerance: any): boolean {
  return allergyIntolerance.resourceType === 'AllergyIntolerance';
}

/**
 * Social History → Observation, QuestionnaireResponse
 * Operational Definition:
 * - Observation resources where:
 *   - category contains code "social-history" (http://terminology.hl7.org/CodeSystem/observation-category)
 *   - OR code.coding contains SNOMED codes for social history (e.g., 160245001, 228272008)
 *   - OR meta.tag contains "social-history"
 * - QuestionnaireResponse resources where:
 *   - questionnaire reference or identifier indicates social history form
 *   - OR meta.tag contains "social-history"
 */
function isSocialHistory(resource: any): boolean {
  if (resource.resourceType === 'Observation') {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || '';
    const catSystem = (category?.coding?.[0]?.system || '').toLowerCase();
    const codeDisplay = (resource.code?.coding?.[0]?.display || '').toLowerCase();
    const tags = resource.meta?.tag || [];
    const hasSocialTag = tags.some((t: any) =>
      (t.code || '').toLowerCase().includes('social-history')
    );

    return (
      catCode === 'social-history' ||
      (catSystem.includes('observation-category') && catCode === 'social-history') ||
      codeDisplay.includes('social history') ||
      codeDisplay.includes('riwayat sosial') ||
      hasSocialTag
    );
  }

  if (resource.resourceType === 'QuestionnaireResponse') {
    const tags = resource.meta?.tag || [];
    const questionnaire = (resource.questionnaire || '').toLowerCase();
    return (
      tags.some((t: any) => (t.code || '').toLowerCase().includes('social-history')) ||
      questionnaire.includes('social-history')
    );
  }

  return false;
}

/**
 * Family History → FamilyMemberHistory
 * Operational Definition:
 * - All FamilyMemberHistory resources belong to Subjective section
 * - No additional filtering needed
 */
function isFamilyHistory(familyMemberHistory: any): boolean {
  return familyMemberHistory.resourceType === 'FamilyMemberHistory';
}

function getFamilyHistoryKey(resource: any): string {
  const rel = (
    resource.relationship?.coding?.[0]?.display ||
    resource.relationship?.coding?.[0]?.code ||
    resource.relationship?.text ||
    ''
  )
    .toLowerCase()
    .trim();

  const conditionObj = resource.condition?.[0];
  const cond = (
    conditionObj?.code?.coding?.[0]?.display ||
    conditionObj?.code?.coding?.[0]?.code ||
    conditionObj?.code?.text ||
    ''
  )
    .toLowerCase()
    .trim();

  const onset = String(
    conditionObj?.onsetString || conditionObj?.onsetAge?.value || conditionObj?.onsetDate || ''
  )
    .toLowerCase()
    .trim();

  const outcome = (
    conditionObj?.outcome?.coding?.[0]?.display ||
    conditionObj?.outcome?.coding?.[0]?.code ||
    conditionObj?.outcome?.text ||
    ''
  )
    .toLowerCase()
    .trim();

  const note = (resource.note?.[0]?.text || '').toLowerCase().trim();

  if (!rel && !cond && !note) {
    return resource.id || JSON.stringify(resource);
  }

  return `${rel}|${cond}|${onset}|${outcome}|${note}`;
}

function getResourceTimestamp(resource: any): number {
  if (resource.date) {
    const t = new Date(resource.date).getTime();
    if (!isNaN(t)) return t;
  }
  if (resource.meta?.lastUpdated) {
    const t = new Date(resource.meta.lastUpdated).getTime();
    if (!isNaN(t)) return t;
  }
  if (resource.period?.start) {
    const t = new Date(resource.period.start).getTime();
    if (!isNaN(t)) return t;
  }
  return 0;
}

function deduplicateFamilyHistory(list: any[]): any[] {
  const map = new Map<string, any>();

  list.forEach((item) => {
    const key = getFamilyHistoryKey(item);
    const existing = map.get(key);

    if (!existing) {
      map.set(key, item);
    } else {
      const tExisting = getResourceTimestamp(existing);
      const tItem = getResourceTimestamp(item);

      if (tItem > tExisting) {
        map.set(key, item);
      } else if (tItem === tExisting) {
        const bExisting = (existing as any).__soapBundleIndex ?? 0;
        const bItem = (item as any).__soapBundleIndex ?? 0;
        if (bItem >= bExisting) {
          map.set(key, item);
        }
      }
    }
  });

  return Array.from(map.values());
}

/**
 * Review of Systems / Other Findings → Condition
 * Operational Definition:
 * - Condition resources that don't fit other categories but are:
 *   - category contains code "review" or display contains "review of systems"
 *   - OR meta.tag contains "ros" or "review-of-systems"
 *   - OR code.coding contains SNOMED codes for review of systems (e.g., 422843007)
 */
function isReviewOfSystems(condition: any): boolean {
  const category = condition.category?.[0];
  const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();
  const codeDisplay = (condition.code?.coding?.[0]?.display || '').toLowerCase();
  const tags = condition.meta?.tag || [];
  const hasROSTag = tags.some(
    (t: any) =>
      (t.code || '').toLowerCase().includes('ros') ||
      (t.display || '').toLowerCase().includes('review-of-systems')
  );

  return (
    catDisplay.includes('review of systems') ||
    catDisplay.includes('ros') ||
    codeDisplay.includes('review of systems') ||
    hasROSTag
  );
}

/**
 * ============================================================================
 * O - OBJECTIVE
 * Observable, measurable findings
 */

/**
 * Vital Signs → Observation
 * Operational Definition:
 * - Observation resources where:
 *   - category contains code "vital-signs" (http://terminology.hl7.org/CodeSystem/observation-category)
 *   - OR code.coding contains LOINC codes for vital signs (e.g., 85354-9, 8867-4, 9279-1)
 *   - OR display name contains common vital sign terms (blood pressure, heart rate, temperature, etc.)
 */
function isVitalSign(observation: any): boolean {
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
  ];

  return (
    catCode === 'vital-signs' ||
    (catSystem.includes('observation-category') && catCode === 'vital-signs') ||
    vitalSignTerms.some((term) => codeDisplay.includes(term)) ||
    codeCode.startsWith('85354') || // LOINC vital signs panel
    codeCode.startsWith('8867') || // Heart rate
    codeCode.startsWith('9279') // Respiratory rate
  );
}

/**
 * Anthropometry → Observation
 * Operational Definition:
 * - Observation resources where:
 *   - code.coding contains LOINC codes for anthropometry (e.g., 29463-7, 8302-2, 3137-7)
 *   - OR display name contains anthropometric terms (height, weight, BMI, head circumference, etc.)
 */
function isAnthropometry(observation: any): boolean {
  const codeDisplay = (
    observation.code?.coding?.[0]?.display ||
    observation.code?.text ||
    ''
  ).toLowerCase();
  const codeCode = (observation.code?.coding?.[0]?.code || '').toLowerCase();

  const anthropometryTerms = [
    'height',
    'weight',
    'bmi',
    'body mass index',
    'head circumference',
    'waist circumference',
    'tinggi',
    'berat',
    'lingkar kepala',
  ];

  return (
    anthropometryTerms.some((term) => codeDisplay.includes(term)) ||
    codeCode.startsWith('29463') || // Body weight
    codeCode.startsWith('8302') || // Body height
    codeCode.startsWith('3137') || // Head circumference
    codeCode.startsWith('39156-5') // BMI
  );
}

/**
 * Physical Examinations → Observation
 * Operational Definition:
 * - Observation resources where:
 *   - category contains code "exam" or display contains "physical examination"
 *   - OR code.coding contains SNOMED codes for physical examination (e.g., 270061009)
 *   - OR meta.tag contains "physical-exam" or "physical-examination"
 *   - AND NOT vital signs or anthropometry (those have their own categories)
 */
function isPhysicalExamination(observation: any): boolean {
  if (isVitalSign(observation) || isAnthropometry(observation)) {
    return false;
  }

  const category = observation.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';
  const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();
  const codeDisplay = (
    observation.code?.coding?.[0]?.display ||
    observation.code?.text ||
    ''
  ).toLowerCase();
  const tags = observation.meta?.tag || [];
  const hasExamTag = tags.some(
    (t: any) =>
      (t.code || '').toLowerCase().includes('physical-exam') ||
      (t.display || '').toLowerCase().includes('physical-examination')
  );

  return (
    catCode === 'exam' ||
    catDisplay.includes('physical examination') ||
    catDisplay.includes('pemeriksaan fisik') ||
    codeDisplay.includes('physical examination') ||
    codeDisplay.includes('pemeriksaan fisik') ||
    hasExamTag
  );
}

/**
 * Laboratory Results → Observation, DiagnosticReport
 * Operational Definition:
 * - Observation resources where:
 *   - category contains code "laboratory" (http://terminology.hl7.org/CodeSystem/observation-category)
 *   - OR code.coding contains LOINC codes (typically numeric codes)
 *   - OR meta.tag contains "laboratory" or "lab"
 * - DiagnosticReport resources where:
 *   - category contains code "LAB" or display contains "laboratory"
 *   - OR code.coding contains LOINC codes for lab panels
 */
function isLaboratoryResult(resource: any): boolean {
  if (resource.resourceType === 'Observation') {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || '';
    const catSystem = (category?.coding?.[0]?.system || '').toLowerCase();
    const codeDisplay = (
      resource.code?.coding?.[0]?.display ||
      resource.code?.text ||
      ''
    ).toLowerCase();
    const tags = resource.meta?.tag || [];
    const hasLabTag = tags.some(
      (t: any) =>
        (t.code || '').toLowerCase().includes('laboratory') ||
        (t.code || '').toLowerCase().includes('lab')
    );

    return (
      catCode === 'laboratory' ||
      (catSystem.includes('observation-category') && catCode === 'laboratory') ||
      codeDisplay.includes('laboratory') ||
      codeDisplay.includes('lab') ||
      codeDisplay.includes('laboratorium') ||
      hasLabTag
    );
  }

  if (resource.resourceType === 'DiagnosticReport') {
    const category = resource.category?.[0];
    const catCode = (category?.coding?.[0]?.code || '').toUpperCase();
    const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();
    const codeDisplay = (
      resource.code?.coding?.[0]?.display ||
      resource.code?.text ||
      ''
    ).toLowerCase();

    // Lab category codes based on HL7 v2-0074
    const labCategoryCodes = new Set([
      'LAB',
      'CH',
      'HM',
      'MB',
      'MCB',
      'MYC',
      'PAR',
      'PHR',
      'PAT',
      'URN',
      'BG',
      'BLB',
      'CG',
      'CP',
      'EC',
      'EN',
      'GE',
      'IMM',
      'OSL',
      'PF',
      'RC',
      'SR',
      'SP',
      'TX',
      'VR',
    ]);

    // Check category code first (most reliable)
    if (labCategoryCodes.has(catCode)) {
      return true;
    }

    // Fallback to display name matching
    return (
      catCode === 'LAB' ||
      catDisplay.includes('laboratory') ||
      catDisplay.includes('lab') ||
      catDisplay.includes('chemistry') ||
      catDisplay.includes('hematology') ||
      catDisplay.includes('microbiology') ||
      catDisplay.includes('pathology') ||
      codeDisplay.includes('laboratory') ||
      codeDisplay.includes('lab')
    );
  }

  return false;
}

/**
 * Imaging Study / Radiology Results → ImagingStudy, Observation, DiagnosticReport
 * Operational Definition:
 * - ImagingStudy resources: All belong to Objective section
 * - Observation resources where:
 *   - category contains code "imaging" (http://terminology.hl7.org/CodeSystem/observation-category)
 *   - OR derivedFrom references an ImagingStudy
 *   - OR meta.tag contains "imaging" or "radiology"
 * - DiagnosticReport resources where:
 *   - category contains code "RAD" or display contains "radiology" or "imaging"
 *   - OR imagingStudy references an ImagingStudy
 */
function isImagingResult(resource: any): boolean {
  if (resource.resourceType === 'ImagingStudy') {
    return true;
  }

  if (resource.resourceType === 'Observation') {
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || '';
    const catSystem = (category?.coding?.[0]?.system || '').toLowerCase();
    const derivedFrom = resource.derivedFrom || [];
    const hasImagingRef = derivedFrom.some(
      (ref: any) =>
        (ref.reference || '').includes('ImagingStudy') ||
        (ref.display || '').toLowerCase().includes('imaging')
    );
    const tags = resource.meta?.tag || [];
    const hasImagingTag = tags.some(
      (t: any) =>
        (t.code || '').toLowerCase().includes('imaging') ||
        (t.code || '').toLowerCase().includes('radiology')
    );

    return (
      catCode === 'imaging' ||
      (catSystem.includes('observation-category') && catCode === 'imaging') ||
      hasImagingRef ||
      hasImagingTag
    );
  }

  if (resource.resourceType === 'DiagnosticReport') {
    const category = resource.category?.[0];
    const catCode = (category?.coding?.[0]?.code || '').toUpperCase();
    const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();
    const codeDisplay = (
      resource.code?.coding?.[0]?.display ||
      resource.code?.text ||
      ''
    ).toLowerCase();
    const imagingStudy = resource.imagingStudy || [];
    const hasImagingRef = imagingStudy.length > 0;

    // Lab category codes - if it's a lab category, it's NOT imaging
    const labCategoryCodes = new Set([
      'LAB',
      'CH',
      'HM',
      'MB',
      'MCB',
      'MYC',
      'PAR',
      'PHR',
      'PAT',
      'URN',
      'BG',
      'BLB',
      'CG',
      'CP',
      'EC',
      'EN',
      'GE',
      'IMM',
      'OSL',
      'PF',
      'RC',
      'SR',
      'SP',
      'TX',
      'VR',
    ]);

    // If it's a lab category, it's not imaging
    if (labCategoryCodes.has(catCode)) {
      return false;
    }

    // Radiology category codes based on HL7 v2-0074
    const radCategoryCodes = new Set(['RAD', 'CT', 'XRC', 'IMG', 'CUS', 'OUS', 'RUS', 'RX']);

    // Check category code first (most reliable)
    if (radCategoryCodes.has(catCode)) {
      return true;
    }

    // Fallback to display name matching and imagingStudy reference
    return (
      catDisplay.includes('radiology') ||
      catDisplay.includes('imaging') ||
      catDisplay.includes('radiologi') ||
      catDisplay.includes('radiograph') ||
      codeDisplay.includes('x-ray') ||
      codeDisplay.includes('ct') ||
      codeDisplay.includes('mri') ||
      codeDisplay.includes('ultrasound') ||
      codeDisplay.includes('scan') ||
      hasImagingRef
    );
  }

  return false;
}

/**
 * Other Diagnostic Test Results → Observation, DiagnosticReport
 * Operational Definition:
 * - Observation resources that are NOT vital signs, anthropometry, physical exam, lab, or imaging
 *   - category contains code "procedure" or other diagnostic categories
 *   - OR code.coding indicates diagnostic testing
 * - DiagnosticReport resources that are NOT lab or imaging
 *   - category contains other diagnostic categories (e.g., "CUS" for cardiac ultrasound)
 */
function isOtherDiagnosticTest(resource: any): boolean {
  if (resource.resourceType === 'Observation') {
    // Exclude already categorized observations
    if (
      isVitalSign(resource) ||
      isAnthropometry(resource) ||
      isPhysicalExamination(resource) ||
      isLaboratoryResult(resource) ||
      isImagingResult(resource)
    ) {
      return false;
    }

    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || '';
    const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();

    return (
      catCode === 'procedure' || catDisplay.includes('diagnostic') || catDisplay.includes('test')
    );
  }

  if (resource.resourceType === 'DiagnosticReport') {
    // Exclude lab and imaging
    if (isLaboratoryResult(resource) || isImagingResult(resource)) {
      return false;
    }

    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || '';
    const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();

    return (
      catCode !== 'LAB' &&
      catCode !== 'RAD' &&
      (catDisplay.includes('diagnostic') || catDisplay.includes('test'))
    );
  }

  return false;
}

/**
 * Kemkes Observation: category `survey` + clinical-term Surat Pengantar Rujukan.
 * Excluded from Objective "Other Findings" (handled in categorizeResource → other resources).
 */
function isKemkesSurveyReferralLetterObservation(observation: any): boolean {
  if (observation?.resourceType !== 'Observation') {
    return false;
  }
  const categories = Array.isArray(observation.category) ? observation.category : [];
  const hasSurveyCategory = categories.some((cat: any) =>
    (Array.isArray(cat?.coding) ? cat.coding : []).some(
      (c: any) =>
        c?.code === 'survey' &&
        String(c?.system || '')
          .toLowerCase()
          .includes('observation-category')
    )
  );
  if (!hasSurveyCategory) {
    return false;
  }
  const codings = observation.code?.coding;
  if (!Array.isArray(codings)) {
    return false;
  }
  const kemkesPrefix = KEMKES_TERMINOLOGY_SYSTEM.toLowerCase();
  return codings.some(
    (c: any) =>
      c?.code === KEMKES_SURAT_PENGANTAR_RUJUKAN_OBSERVATION_CODE &&
      String(c?.system || '')
        .toLowerCase()
        .startsWith(kemkesPrefix)
  );
}

/**
 * Other Findings → Observation, Condition
 * Operational Definition:
 * - Observation resources that don't fit other Objective categories
 *   - Default fallback for uncategorized observations
 * - Condition resources that are objective findings (not complaints or diagnoses)
 *   - category indicates objective finding
 *   - OR verificationStatus indicates it's an observed finding
 */
function isOtherFinding(resource: any): boolean {
  if (resource.resourceType === 'Observation') {
    if (isKemkesSurveyReferralLetterObservation(resource)) {
      return false;
    }
    // If it doesn't fit any other category, it's an other finding
    return !(
      isVitalSign(resource) ||
      isAnthropometry(resource) ||
      isPhysicalExamination(resource) ||
      isLaboratoryResult(resource) ||
      isImagingResult(resource) ||
      isOtherDiagnosticTest(resource) ||
      isSocialHistory(resource)
    );
  }

  if (resource.resourceType === 'Condition') {
    // Conditions that are objective findings (not complaints, not diagnoses)
    const category = resource.category?.[0];
    const catCode = category?.coding?.[0]?.code || '';
    // const verificationStatus = resource.verificationStatus?.coding?.[0]?.code || '';

    return (
      catCode === 'finding' // Often used for observed findings
    );
  }

  return false;
}

/**
 * ============================================================================
 * A - ASSESSMENT
 * Clinical assessment, diagnosis, and evaluation
 */

/**
 * Assessment (Notes/Narratives) → ClinicalImpression
 * Operational Definition:
 * - ClinicalImpression resources that are NOT HPI
 *   - AND code.coding contains Kemkes system with code TK000056
 */
function isAssessment(clinicalImpression: any): boolean {
  if (isHPI(clinicalImpression)) {
    return false;
  }

  const codings = clinicalImpression.code?.coding;
  if (!Array.isArray(codings)) {
    return false;
  }

  return codings.some(
    (c: any) =>
      c?.code === CLINICAL_IMPRESSION_ASSESSMENT_CODE && c?.system === KEMKES_TERMINOLOGY_SYSTEM
  );
}

/**
 * Diagnosis – Primary (with severity/stage) → Condition
 * Operational Definition:
 * - Condition resources where:
 *   - category contains code "encounter-diagnosis"
 *   - AND encounter.diagnosis.use contains code "primary" or display contains "primary"
 *   - OR severity is present (indicates primary diagnosis with severity)
 *   - OR stage is present (indicates primary diagnosis with staging)
 */
function isPrimaryDiagnosis(condition: any, encounter?: any): boolean {
  const category = condition.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';

  // Check encounter diagnosis use
  const encounterDiagnoses = encounter?.diagnosis || [];
  const isPrimaryInEncounter = encounterDiagnoses.some((diag: any) => {
    const conditionRef = diag.condition?.reference || '';
    const conditionId = condition.id || '';
    const matches = conditionRef.includes(conditionId) || conditionRef.endsWith(conditionId);
    if (matches) {
      const use = diag.use?.coding?.[0]?.code || '';
      const useDisplay = (diag.use?.coding?.[0]?.display || '').toLowerCase();
      return use === 'primary' || useDisplay.includes('primary');
    }
    return false;
  });

  const hasSeverity = !!condition.severity;
  const hasStage = !!condition.stage;

  return (
    (catCode === 'encounter-diagnosis' && isPrimaryInEncounter) ||
    (catCode === 'encounter-diagnosis' && (hasSeverity || hasStage)) ||
    isPrimaryInEncounter
  );
}

/**
 * Complications + Comorbidities (with severity/stage) → Condition
 * Operational Definition:
 * - Condition resources where:
 *   - category contains code "encounter-diagnosis"
 *   - AND encounter.diagnosis.use contains code "secondary" or display contains "secondary"
 *   - OR severity is present AND it's not the primary diagnosis
 *   - OR stage is present AND it's not the primary diagnosis
 */
function isComplicationOrComorbidity(condition: any, encounter?: any): boolean {
  if (isPrimaryDiagnosis(condition, encounter)) {
    return false;
  }

  const category = condition.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';

  // Check encounter diagnosis use
  const encounterDiagnoses = encounter?.diagnosis || [];
  const isSecondaryInEncounter = encounterDiagnoses.some((diag: any) => {
    const conditionRef = diag.condition?.reference || '';
    const conditionId = condition.id || '';
    const matches = conditionRef.includes(conditionId) || conditionRef.endsWith(conditionId);
    if (matches) {
      const use = diag.use?.coding?.[0]?.code || '';
      const useDisplay = (diag.use?.coding?.[0]?.display || '').toLowerCase();
      return (
        use === 'secondary' ||
        useDisplay.includes('secondary') ||
        useDisplay.includes('comorbidity')
      );
    }
    return false;
  });

  const hasSeverity = !!condition.severity;
  const hasStage = !!condition.stage;

  return (
    (catCode === 'encounter-diagnosis' && isSecondaryInEncounter) ||
    (catCode === 'encounter-diagnosis' &&
      (hasSeverity || hasStage) &&
      !isPrimaryDiagnosis(condition, encounter))
  );
}

/**
 * Differential Diagnosis → Condition
 * Operational Definition:
 * - Condition resources where:
 *   - verificationStatus contains code "differential" or display contains "differential"
 *   - OR meta.tag contains "differential-diagnosis"
 *   - OR clinicalStatus indicates it's a differential (e.g., "differential")
 */
function isDifferentialDiagnosis(condition: any): boolean {
  const verificationStatus = condition.verificationStatus?.coding?.[0]?.code || '';
  const verificationDisplay = (
    condition.verificationStatus?.coding?.[0]?.display || ''
  ).toLowerCase();
  const clinicalStatus = condition.clinicalStatus?.coding?.[0]?.code || '';
  const clinicalDisplay = (condition.clinicalStatus?.coding?.[0]?.display || '').toLowerCase();
  const tags = condition.meta?.tag || [];
  const hasDifferentialTag = tags.some(
    (t: any) =>
      (t.code || '').toLowerCase().includes('differential-diagnosis') ||
      (t.display || '').toLowerCase().includes('differential')
  );

  return (
    verificationStatus === 'differential' ||
    verificationDisplay.includes('differential') ||
    clinicalStatus === 'differential' ||
    clinicalDisplay.includes('differential') ||
    hasDifferentialTag
  );
}

/**
 * Prognosis → ClinicalImpression, RiskAssessment
 * Operational Definition:
 * - ClinicalImpression resources where:
 *   - description or summary contains prognosis-related narrative
 *   - OR meta.tag contains "prognosis"
 * - RiskAssessment resources:
 *   - All RiskAssessment resources belong to Assessment section
 */
function isPrognosis(resource: any): boolean {
  if (resource.resourceType === 'ClinicalImpression') {
    const description = (resource.description || resource.summary || '').toLowerCase();
    const tags = resource.meta?.tag || [];
    const hasPrognosisTag = tags.some((t: any) =>
      (t.code || '').toLowerCase().includes('prognosis')
    );

    const codeCodings = resource.code?.coding || [];
    const hasPrognosisCode = codeCodings.some((c: any) => {
      const code = c.code || '';
      const display = (c.display || '').toLowerCase();
      return code === '20481000' || display.includes('prognosis') || display.includes('prognosa');
    });

    const hasPrognosisConcept =
      Array.isArray(resource.prognosisCodeableConcept) &&
      resource.prognosisCodeableConcept.length > 0;

    return (
      description.includes('prognosis') ||
      description.includes('prognosa') ||
      hasPrognosisTag ||
      hasPrognosisCode ||
      hasPrognosisConcept
    );
  }

  if (resource.resourceType === 'RiskAssessment') {
    return true;
  }

  return false;
}

/**
 * ============================================================================
 * P - PLAN
 * Treatment plan, orders, and follow-up
 */

/**
 * Medication (Prescription) → MedicationRequest
 * Operational Definition:
 * - All MedicationRequest resources belong to Plan section
 * - No additional filtering needed
 */
function isMedicationPrescription(medicationRequest: any): boolean {
  return medicationRequest.resourceType === 'MedicationRequest';
}

/**
 * Checks if DocumentReference represents an E-Resep / Prescription
 * Type code LOINC: 57833-6 ("Prescription for medication")
 * Or category LOINC: 18776-5 ("Plan of care note") with prescription-related type/description
 */
export function isPrescriptionDocumentReference(resource: any): boolean {
  if (!resource || resource.resourceType !== 'DocumentReference') {
    return false;
  }

  const typeCodings = Array.isArray(resource.type?.coding) ? resource.type.coding : [];
  const hasPrescriptionTypeCode = typeCodings.some((c: any) => {
    const code = c.code || '';
    const display = (c.display || '').toLowerCase();
    return code === '57833-6' || display.includes('prescription');
  });

  if (hasPrescriptionTypeCode) {
    return true;
  }

  const categoryCodings = Array.isArray(resource.category)
    ? resource.category.flatMap((cat: any) => (Array.isArray(cat.coding) ? cat.coding : []))
    : [];

  const hasPlanOfCareCategory = categoryCodings.some((c: any) => c.code === '18776-5');
  const description = (resource.description || '').toLowerCase();
  const masterIdentifierSystem = (resource.masterIdentifier?.system || '').toLowerCase();
  const identifierSystems = (resource.identifier || []).map((id: any) =>
    (id.system || '').toLowerCase()
  );

  const hasPrescriptionIdentifier =
    masterIdentifierSystem.includes('prescription') ||
    identifierSystems.some((sys: string) => sys.includes('prescription'));

  if (
    hasPlanOfCareCategory &&
    (hasPrescriptionIdentifier || description.includes('obat') || description.includes('resep'))
  ) {
    return true;
  }

  return false;
}

/**
 * Checks if ServiceRequest has Lab or Radiology category codes (363679005 or 108252007)
 */
function hasLabOrRadiologyCategoryCode(serviceRequest: any): boolean {
  if (!serviceRequest || !serviceRequest.category || !Array.isArray(serviceRequest.category)) {
    return false;
  }

  return serviceRequest.category.some((cat: any) => {
    if (!cat.coding || !Array.isArray(cat.coding)) {
      return false;
    }
    return cat.coding.some((coding: any) => {
      const code = coding.code || '';
      // 363679005 = Radiology/Imaging (SNOMED CT)
      // 108252007 = Laboratory (SNOMED CT)
      // TK000028 = Diagnostic procedure (http://terminology.kemkes.go.id)
      return code === '363679005' || code === '108252007' || code === 'TK000028';
    });
  });
}

/**
 * Checks if ServiceRequest has valid order intent
 */
function hasOrderIntent(serviceRequest: any): boolean {
  const intent = (serviceRequest.intent || '').toLowerCase();
  // FHIR ServiceRequest intent values: proposal, plan, order, original-order, reflex-order, filler-order, instance-order
  return (
    intent === 'order' ||
    intent === 'plan' ||
    intent === 'original-order' ||
    intent === 'reflex-order' ||
    intent === 'filler-order' ||
    intent === 'instance-order'
  );
}

/**
 * Diagnostic Test Ordered → ServiceRequest
 * Operational Definition:
 * - ServiceRequest resources where:
 *   - intent is "order", "plan", "original-order", etc. (any order intent)
 *   - AND code.coding indicates diagnostic test (lab, imaging, or other diagnostic)
 *   - AND status is not "completed" or "cancelled" (it's an order, not a result)
 *   - OR category contains code 363679005 (Radiology) or 108252007 (Laboratory)
 */
function isDiagnosticTestOrdered(serviceRequest: any): boolean {
  // Check for Lab or Radiology category codes first (priority)
  if (hasLabOrRadiologyCategoryCode(serviceRequest)) {
    // Allow any status for category codes 363679005 and 108252007
    return hasOrderIntent(serviceRequest);
  }

  const status = (serviceRequest.status || '').toLowerCase();
  const codeDisplay = (
    serviceRequest.code?.coding?.[0]?.display ||
    serviceRequest.code?.text ||
    ''
  ).toLowerCase();

  // Check if it's a diagnostic test
  const isLab =
    codeDisplay.includes('lab') ||
    codeDisplay.includes('laboratory') ||
    codeDisplay.includes('laboratorium');
  const isImaging =
    codeDisplay.includes('x-ray') ||
    codeDisplay.includes('radiologi') ||
    codeDisplay.includes('imaging') ||
    codeDisplay.includes('ct') ||
    codeDisplay.includes('mri') ||
    codeDisplay.includes('ultrasound');
  const isDiagnostic = isLab || isImaging || codeDisplay.includes('diagnostic');

  return (
    hasOrderIntent(serviceRequest) &&
    isDiagnostic &&
    status !== 'completed' &&
    status !== 'cancelled'
  );
}

/**
 * Checks if a resource has KPTL or ICD-9-CM code system
 * Used to identify procedures that should be categorized to Plan section
 */
function hasKPTLOrICD9CMCodeSystem(resource: any): boolean {
  if (!resource || !resource.code || !resource.code.coding) {
    return false;
  }

  const codings = Array.isArray(resource.code.coding)
    ? resource.code.coding
    : [resource.code.coding];

  return codings.some((coding: any) => {
    const system = (coding.system || '').toLowerCase();
    return (
      system.includes('kptl') ||
      system.includes('icd-9-cm') ||
      system === 'http://terminology.kemkes.go.id/codesystem/kptl' ||
      system === 'http://hl7.org/fhir/sid/icd-9-cm'
    );
  });
}

/**
 * Procedure / Care Planned → ServiceRequest, Procedure, CarePlan, Goal
 * Operational Definition:
 * - ServiceRequest resources where:
 *   - intent is "order" or "plan"
 *   - AND code.coding indicates procedure (not diagnostic test)
 *   - AND status is not "completed" or "cancelled"
 * - Procedure resources where:
 *   - status is "preparation", "in-progress", or "not-done" (planned procedures)
 *   - OR code.coding uses KPTL or ICD-9-CM code system (should be in Plan)
 * - CarePlan resources: All belong to Plan section
 * - Goal resources: All belong to Plan section
 */
function isProcedureOrCarePlanned(resource: any): boolean {
  if (resource.resourceType === 'ServiceRequest') {
    if (isDiagnosticTestOrdered(resource)) {
      return false; // Diagnostic tests have their own category
    }

    const status = (resource.status || '').toLowerCase();
    const codeDisplay = (
      resource.code?.coding?.[0]?.display ||
      resource.code?.text ||
      ''
    ).toLowerCase();

    const isProcedure =
      codeDisplay.includes('procedure') ||
      codeDisplay.includes('prosedur') ||
      codeDisplay.includes('surgery') ||
      codeDisplay.includes('operasi');

    return (
      hasOrderIntent(resource) && isProcedure && status !== 'completed' && status !== 'cancelled'
    );
  }

  if (resource.resourceType === 'Procedure') {
    // Check if it has KPTL or ICD-9-CM code system - these should go to Plan
    if (hasKPTLOrICD9CMCodeSystem(resource)) {
      return true;
    }

    const status = (resource.status || '').toLowerCase();
    return (
      status === 'preparation' ||
      status === 'in-progress' ||
      status === 'not-done' ||
      status === 'planned'
    );
  }

  if (resource.resourceType === 'CarePlan' || resource.resourceType === 'Goal') {
    return true;
  }

  return false;
}

/**
 * Diet → NutritionOrder
 * Operational Definition:
 * - All NutritionOrder resources belong to Plan section
 * - No additional filtering needed
 */
function isDiet(nutritionOrder: any): boolean {
  return nutritionOrder.resourceType === 'NutritionOrder';
}

/**
 * Patient Educations → Communication
 * Operational Definition:
 * - Communication resources where:
 *   - category contains code "instruction" or display contains "education"
 *   - OR meta.tag contains "patient-education" or "education"
 *   - OR payload contains educational content
 */
function isPatientEducation(communication: any): boolean {
  const category = communication.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';
  const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();
  const tags = communication.meta?.tag || [];
  const hasEducationTag = tags.some(
    (t: any) =>
      (t.code || '').toLowerCase().includes('patient-education') ||
      (t.code || '').toLowerCase().includes('education')
  );

  return (
    catCode === 'instruction' ||
    catDisplay.includes('education') ||
    catDisplay.includes('edukasi') ||
    hasEducationTag
  );
}

/**
 * Patient Educations → Procedure
 * Operational Definition:
 * - Procedure resources where category (CodeableConcept object or array) has
 *   SNOMED code 409073007, or display/text contains "education" or "edukasi"
 */
const SNOMED_EDUCATION_CODE = '409073007';

function isEducationProcedure(procedure: any): boolean {
  const rawCategory = procedure.category;
  const categories = Array.isArray(rawCategory) ? rawCategory : rawCategory ? [rawCategory] : [];

  return categories.some((category: any) => {
    const codings = Array.isArray(category?.coding) ? category.coding : [];
    const labels = [category?.text, ...codings.map((c: any) => c?.display)]
      .filter(Boolean)
      .map((label: string) => label.toLowerCase());

    return (
      codings.some((c: any) => c?.code === SNOMED_EDUCATION_CODE) ||
      labels.some((label: string) => label.includes('education') || label.includes('edukasi'))
    );
  });
}

/**
 * Follow Up Appointments → Appointment
 * Operational Definition:
 * - All Appointment resources belong to Plan section
 * - No additional filtering needed
 */
function isFollowUpAppointment(appointment: any): boolean {
  return appointment.resourceType === 'Appointment';
}

/**
 * Referral to Other Specialists → ServiceRequest
 * Operational Definition:
 * - ServiceRequest resources where:
 *   - intent is "order" or "plan"
 *   - AND code.coding indicates referral (e.g., SNOMED code 390906007)
 *   - OR category contains code "referral" or display contains "referral"
 *   - OR meta.tag contains "referral"
 */
function isReferral(serviceRequest: any): boolean {
  const codeDisplay = (
    serviceRequest.code?.coding?.[0]?.display ||
    serviceRequest.code?.text ||
    ''
  ).toLowerCase();
  const codeCode = serviceRequest.code?.coding?.[0]?.code || '';
  const category = serviceRequest.category?.[0];
  const catCode = category?.coding?.[0]?.code || '';
  const catDisplay = (category?.coding?.[0]?.display || category?.text || '').toLowerCase();
  const tags = serviceRequest.meta?.tag || [];
  const hasReferralTag = tags.some((t: any) => (t.code || '').toLowerCase().includes('referral'));

  return (
    hasOrderIntent(serviceRequest) &&
    (codeDisplay.includes('referral') ||
      codeDisplay.includes('rujukan') ||
      codeCode === '390906007' || // SNOMED referral code
      catCode === 'referral' ||
      catDisplay.includes('referral') ||
      hasReferralTag)
  );
}

/**
 * Surat Perintah Rawat Inap (SPRI) → ServiceRequest
 * Operational Definition:
 * - ServiceRequest where code.coding includes Kemkes system
 *   `http://terminology.kemkes.go.id` with code `spri` (display: Surat Perintah Rawat Inap)
 * - intent follows standard Plan order intents (order, plan, etc.)
 * Used by `groupResourcesBySOAP` to omit SPRI from SOAP sections and from otherResources.
 */
function isSuratPerintahRawatInap(serviceRequest: any): boolean {
  if (!serviceRequest || serviceRequest.resourceType !== 'ServiceRequest') {
    return false;
  }
  const codings = serviceRequest.code?.coding;
  if (!Array.isArray(codings)) {
    return false;
  }
  const hasSpriCoding = codings.some(
    (c: any) =>
      c.system === KEMKES_TERMINOLOGY_SYSTEM && (c.code || '') === KEMKES_SPRI_REQUEST_CODE
  );
  return hasSpriCoding && hasOrderIntent(serviceRequest);
}

/**
 * ============================================================================
 * MAIN CATEGORIZATION FUNCTION
 * ============================================================================
 */

/**
 * Categorizes a FHIR resource into SOAP sections
 * @param resource - The FHIR resource to categorize
 * @param encounter - Optional encounter resource for context
 * @returns CategorizedResource with section, subsection, resource, reason, and order
 */
export function categorizeResource(resource: any, encounter?: any): CategorizedResource | null {
  if (!resource || !resource.resourceType) {
    return null;
  }

  const encounterStart = encounter?.period?.start;
  const resourceType = resource.resourceType;

  // Alkes (Device / Supply)
  if (
    resourceType === 'Device' ||
    resourceType === 'DeviceRequest' ||
    resourceType === 'DeviceUseStatement' ||
    resourceType === 'SupplyRequest' ||
    resourceType === 'SupplyDelivery'
  ) {
    return {
      section: 'P',
      subsection: 'Penggunaan Alkes',
      resource,
      order: 3,
      reason: 'Device or Supply resource - belongs to Plan section under Penggunaan Alkes',
    };
  }

  // S - SUBJECTIVE
  if (resourceType === 'Condition') {
    if (isChiefComplaint(resource)) {
      return {
        section: 'S',
        subsection: 'Chief Complaints',
        resource,
        order: 0,
        reason: 'Condition identified as chief complaint based on category, code, or meta.tag',
      };
    }
    if (isPastMedicalHistory(resource, encounterStart)) {
      return {
        section: 'S',
        subsection: 'Past Medical History',
        resource,
        order: 0,
        reason:
          'Condition identified as past medical history based on onset date before encounter or meta.tag',
      };
    }
    if (isReviewOfSystems(resource)) {
      return {
        section: 'S',
        subsection: 'Review of Systems / Other Findings',
        resource,
        order: 0,
        reason: 'Condition identified as review of systems based on category, code, or meta.tag',
      };
    }
  }

  if (resourceType === 'ClinicalImpression') {
    if (isHPI(resource)) {
      return {
        section: 'S',
        subsection: 'History of Present Illness (HPI)',
        resource,
        order: 0,
        reason: 'ClinicalImpression identified as HPI based on description, code, or meta.tag',
      };
    }
  }

  if (resourceType === 'Procedure') {
    if (isEducationProcedure(resource)) {
      return {
        section: 'P',
        subsection: 'Patient Educations',
        resource,
        order: 0,
        reason:
          'Procedure identified as patient education based on category SNOMED 409073007 or display "Education"',
      };
    }
    if (isPastMedicalHistory(resource, encounterStart)) {
      return {
        section: 'S',
        subsection: 'Past Medical History',
        resource,
        order: 0,
        reason:
          'Procedure identified as past medical history based on performed date before encounter or meta.tag',
      };
    }
    // Check for KPTL or ICD-9-CM code systems - these should go to Plan section
    if (hasKPTLOrICD9CMCodeSystem(resource)) {
      return {
        section: 'P',
        subsection: 'Procedure / Care Planned',
        resource,
        order: 0,
        reason: 'Procedure identified as planned procedure based on KPTL or ICD-9-CM code system',
      };
    }
  }

  if (resourceType === 'MedicationStatement') {
    if (isPastMedication(resource, encounterStart)) {
      return {
        section: 'S',
        subsection: 'Past Medications / Personal Medication Lists',
        resource,
        order: 0,
        reason:
          'MedicationStatement identified as past medication based on effective date before encounter, category, or meta.tag',
      };
    }
  }

  if (isAllergy(resource)) {
    return {
      section: 'S',
      subsection: 'Allergies',
      resource,
      order: 0,
      reason: 'AllergyIntolerance resource - all allergies belong to Subjective section',
    };
  }

  if (isSocialHistory(resource)) {
    return {
      section: 'S',
      subsection: 'Social History',
      resource,
      order: 0,
      reason: 'Resource identified as social history based on category, code, or meta.tag',
    };
  }

  if (isFamilyHistory(resource)) {
    return {
      section: 'S',
      subsection: 'Family History',
      resource,
      order: 0,
      reason: 'FamilyMemberHistory resource - all family history belongs to Subjective section',
    };
  }

  // O - OBJECTIVE
  if (resourceType === 'Observation') {
    if (isVitalSign(resource)) {
      return {
        section: 'O',
        subsection: 'Vital Signs',
        resource,
        order: 0,
        reason:
          'Observation identified as vital sign based on category code "vital-signs" or LOINC codes',
      };
    }
    if (isAnthropometry(resource)) {
      return {
        section: 'O',
        subsection: 'Anthropometry',
        resource,
        order: 0,
        reason: 'Observation identified as anthropometry based on LOINC codes or display name',
      };
    }
    if (isPhysicalExamination(resource)) {
      return {
        section: 'O',
        subsection: 'Physical Examinations',
        resource,
        order: 0,
        reason:
          'Observation identified as physical examination based on category, code, or meta.tag',
      };
    }
    if (isLaboratoryResult(resource)) {
      return {
        section: 'O',
        subsection: 'Laboratory Results',
        resource,
        order: 0,
        reason:
          'Observation identified as laboratory result based on category code "laboratory" or meta.tag',
      };
    }
    if (isImagingResult(resource)) {
      return {
        section: 'O',
        subsection: 'Imaging Study / Radiology Results',
        resource,
        order: 0,
        reason:
          'Observation identified as imaging result based on category code "imaging", derivedFrom reference, or meta.tag',
      };
    }
    if (isOtherDiagnosticTest(resource)) {
      return {
        section: 'O',
        subsection: 'Other Diagnostic Test Results',
        resource,
        order: 0,
        reason: 'Observation identified as other diagnostic test based on category or code',
      };
    }
    if (isOtherFinding(resource)) {
      return {
        section: 'O',
        subsection: 'Other Findings',
        resource,
        order: 0,
        reason: 'Observation identified as other finding (fallback for uncategorized observations)',
      };
    }
  }

  if (resourceType === 'DiagnosticReport') {
    if (isLaboratoryResult(resource)) {
      return {
        section: 'O',
        subsection: 'Laboratory Results',
        resource,
        order: 0,
        reason:
          'DiagnosticReport identified as laboratory result based on category code "LAB" or display name',
      };
    }
    if (isImagingResult(resource)) {
      return {
        section: 'O',
        subsection: 'Imaging Study / Radiology Results',
        resource,
        order: 0,
        reason:
          'DiagnosticReport identified as imaging result based on category code "RAD", imagingStudy reference, or display name',
      };
    }
    if (isOtherDiagnosticTest(resource)) {
      return {
        section: 'O',
        subsection: 'Other Diagnostic Test Results',
        resource,
        order: 0,
        reason: 'DiagnosticReport identified as other diagnostic test (not lab or imaging)',
      };
    }
  }

  if (isImagingResult(resource)) {
    return {
      section: 'O',
      subsection: 'Imaging Study / Radiology Results',
      resource,
      order: 0,
      reason: 'ImagingStudy resource - all imaging studies belong to Objective section',
    };
  }

  if (resourceType === 'Condition' && isOtherFinding(resource)) {
    return {
      section: 'O',
      subsection: 'Other Findings',
      resource,
      order: 0,
      reason: 'Condition identified as objective finding based on category or verificationStatus',
    };
  }

  // A - ASSESSMENT
  if (resourceType === 'ClinicalImpression') {
    if (isAssessment(resource)) {
      return {
        section: 'A',
        subsection: 'Assessment (Notes/Narratives)',
        resource,
        order: 0,
        reason:
          'ClinicalImpression identified as assessment: Kemkes terminology code TK000056 (rasional klinis)',
      };
    }
    if (isPrognosis(resource)) {
      return {
        section: 'A',
        subsection: 'Prognosis',
        resource,
        order: 0,
        reason: 'ClinicalImpression identified as prognosis based on description or meta.tag',
      };
    }
  }

  if (resourceType === 'Condition') {
    if (isPrimaryDiagnosis(resource, encounter)) {
      return {
        section: 'A',
        subsection: 'Diagnosa Kunjungan',
        resource,
        order: 0,
        reason:
          'Condition identified as primary diagnosis based on encounter.diagnosis.use="primary" or presence of severity/stage',
      };
    }
    if (isComplicationOrComorbidity(resource, encounter)) {
      return {
        section: 'A',
        subsection: 'Complications + Comorbidities (with severity/stage)',
        resource,
        order: 0,
        reason:
          'Condition identified as complication/comorbidity based on encounter.diagnosis.use="secondary" or severity/stage with non-primary status',
      };
    }
    if (isDifferentialDiagnosis(resource)) {
      return {
        section: 'A',
        subsection: 'Differential Diagnosis',
        resource,
        order: 0,
        reason:
          'Condition identified as differential diagnosis based on verificationStatus="differential" or meta.tag',
      };
    }
  }

  if (isPrognosis(resource)) {
    return {
      section: 'A',
      subsection: 'Prognosis',
      resource,
      order: 0,
      reason: 'RiskAssessment resource - all risk assessments belong to Assessment section',
    };
  }

  // P - PLAN
  if (isMedicationPrescription(resource)) {
    return {
      section: 'P',
      subsection: 'Medication (Prescription)',
      resource,
      order: 0,
      reason: 'MedicationRequest resource - all medication prescriptions belong to Plan section',
    };
  }

  if (isPrescriptionDocumentReference(resource)) {
    return {
      section: 'P',
      subsection: 'Medication (Prescription)',
      resource,
      order: 0,
      reason:
        'DocumentReference resource - prescription for medication belongs to Plan section under Medication (Prescription)',
    };
  }

  if (resourceType === 'MedicationAdministration') {
    return {
      section: 'P',
      subsection: 'Medication (Prescription)',
      resource,
      order: 0,
      reason:
        'MedicationAdministration resource - belongs to Plan section under Medication (Prescription)',
    };
  }

  if (resourceType === 'MedicationDispense') {
    return {
      section: 'P',
      subsection: 'Medication (Prescription)',
      resource,
      order: 0,
      reason:
        'MedicationDispense resource - belongs to Plan section under Medication (Prescription)',
    };
  }

  if (resourceType === 'ServiceRequest') {
    if (isDiagnosticTestOrdered(resource)) {
      const reason = hasLabOrRadiologyCategoryCode(resource)
        ? 'ServiceRequest identified as diagnostic test order based on category code 363679005 (Radiology) or 108252007 (Laboratory)'
        : 'ServiceRequest identified as diagnostic test order based on intent="order"/"plan" and diagnostic code';
      return {
        section: 'P',
        subsection: 'Diagnostic Test Ordered',
        resource,
        order: 0,
        reason,
      };
    }
    if (isReferral(resource)) {
      return {
        section: 'P',
        subsection: 'Referral to Other Specialists',
        resource,
        order: 0,
        reason:
          'ServiceRequest identified as referral based on intent="order"/"plan" and referral code/category/meta.tag',
      };
    }
    if (isProcedureOrCarePlanned(resource)) {
      return {
        section: 'P',
        subsection: 'Procedure / Care Planned',
        resource,
        order: 0,
        reason:
          'ServiceRequest identified as procedure order based on intent="order"/"plan" and procedure code',
      };
    }
  }

  if (resourceType === 'Procedure' && isProcedureOrCarePlanned(resource)) {
    return {
      section: 'P',
      subsection: 'Procedure / Care Planned',
      resource,
      order: 0,
      reason:
        'Procedure identified as planned procedure based on status="preparation"/"in-progress"/"not-done"',
    };
  }

  if (isProcedureOrCarePlanned(resource)) {
    return {
      section: 'P',
      subsection: 'Procedure / Care Planned',
      resource,
      order: 0,
      reason: 'CarePlan or Goal resource - all care plans and goals belong to Plan section',
    };
  }

  if (isDiet(resource)) {
    return {
      section: 'P',
      subsection: 'Diet',
      resource,
      order: 0,
      reason: 'NutritionOrder resource - all nutrition orders belong to Plan section',
    };
  }

  if (isPatientEducation(resource)) {
    return {
      section: 'P',
      subsection: 'Patient Educations',
      resource,
      order: 0,
      reason:
        'Communication identified as patient education based on category="instruction" or meta.tag',
    };
  }

  if (isFollowUpAppointment(resource)) {
    return {
      section: 'P',
      subsection: 'Follow Up Appointments',
      resource,
      order: 0,
      reason: 'Appointment resource - all appointments belong to Plan section',
    };
  }

  // Default: If resource doesn't fit any category, assign to most reasonable section
  // with explanation
  if (resourceType === 'Condition') {
    return {
      section: 'A',
      subsection: 'Diagnosa',
      resource,
      order: 1,
      reason:
        'Condition defaulted to Assessment section (primary diagnosis) - no specific categorization criteria matched',
    };
  }

  if (resourceType === 'Observation') {
    if (isKemkesSurveyReferralLetterObservation(resource)) {
      return null;
    }
    return {
      section: 'O',
      subsection: 'Other Findings',
      resource,
      order: 0,
      reason:
        'Observation defaulted to Objective section (other findings) - no specific categorization criteria matched',
    };
  }

  // Unknown resource type - return null (won't be displayed)
  return null;
}

/**
 * Groups resources by SOAP section and subsection
 */
const MED_REVIEW_QUESTIONNAIRE = 'https://fhir.kemkes.go.id/Questionnaire/Q0007';

const pushUnique = (collection: any[], resource: any) => {
  if (!resource) return;
  if (!resource.id) {
    collection.push(resource);
    return;
  }
  if (!collection.some((item: any) => item && item.id === resource.id)) {
    collection.push(resource);
  }
};

function normalizeQuestionnaireUrl(url?: string) {
  if (!url) return '';
  return url.toString().toLowerCase();
}

function isMedicationReviewQuestionnaire(resource: any) {
  if (!resource || resource.resourceType !== 'QuestionnaireResponse') return false;
  const qUrl = normalizeQuestionnaireUrl(resource.questionnaire);
  return qUrl.includes('/questionnaire/q0007') || qUrl === MED_REVIEW_QUESTIONNAIRE.toLowerCase();
}

export function parseReference(ref: any) {
  if (!ref) return null;
  const reference = typeof ref === 'string' ? ref : ref.reference || '';
  if (!reference) return null;
  const sanitized = reference.replace(/^https?:\/\//i, '');
  const parts = sanitized.split('/');
  if (parts.length < 2) return null;
  const idPart = parts.pop();
  const typePart = parts.pop();
  if (!typePart || !idPart) return null;
  const cleanId = idPart.split('?')[0];
  return {
    type: typePart,
    id: cleanId,
    key: `${typePart}/${cleanId}`,
  };
}

export function groupResourcesBySOAP(
  resources: any[],
  encounter?: any
): { grouped: Record<string, Record<string, any[]>>; otherResources: any[] } {
  const grouped: Record<string, Record<string, any[]>> = {
    S: {},
    O: {},
    A: {},
    P: {},
  };

  const skipTypes = new Set([
    'Composition',
    'Encounter',
    'Patient',
    'Organization',
    'Practitioner',
    'PractitionerRole',
    'Bundle',
    'Invoice',
    'Medication',
    'ChargeItem',
    'Provenance',
    'Location',
    'Account',
    'OperationOutcome',
  ]);
  const uncategorizedResources: any[] = [];
  const resourceMap = new Map<string, any>();
  const medicationRequestIds = new Set<string>();
  const medicationDispenseIds = new Set<string>();
  const medRelations: Record<
    string,
    { questionnaires: any[]; dispenses: any[]; medications: any[]; administrations: any[] }
  > = {};
  const consumedResources = new Set<any>();

  const ensureRelation = (id: string) => {
    if (!medRelations[id]) {
      medRelations[id] = {
        questionnaires: [],
        dispenses: [],
        medications: [],
        administrations: [],
      };
    }
    return medRelations[id];
  };

  resources.forEach((resource) => {
    if (resource && resource.resourceType && resource.id) {
      resourceMap.set(`${resource.resourceType}/${resource.id}`, resource);
      if (isEnteredInError(resource)) return;
      if (resource.resourceType === 'MedicationRequest') {
        medicationRequestIds.add(resource.id);
      }
      if (resource.resourceType === 'MedicationDispense') {
        medicationDispenseIds.add(resource.id);
      }
    }
  });

  // Omit resources already nested under DiagnosticReportRenderer (resource.result → Observation, etc.)
  resources.forEach((resource) => {
    if (resource?.resourceType !== 'DiagnosticReport' || !Array.isArray(resource.result)) {
      return;
    }
    if (isEnteredInError(resource)) return;
    resource.result.forEach((result: any) => {
      const parsed = parseReference(result);
      if (!parsed) return;
      const referenced = resourceMap.get(parsed.key);
      if (referenced && !isEnteredInError(referenced)) {
        consumedResources.add(referenced);
      }
    });
  });

  // Attach QuestionnaireResponse (Q0007) and MedicationDispense to their MedicationRequest parent
  resources.forEach((resource) => {
    if (!resource || !resource.resourceType) return;
    if (isEnteredInError(resource)) return;

    if (
      resource.resourceType === 'QuestionnaireResponse' &&
      isMedicationReviewQuestionnaire(resource)
    ) {
      const basedOnRefs = Array.isArray(resource.basedOn) ? resource.basedOn : [];
      let attached = false;
      basedOnRefs.forEach((ref: any) => {
        const parsed = parseReference(ref);
        if (parsed && parsed.type === 'MedicationRequest' && medicationRequestIds.has(parsed.id)) {
          pushUnique(ensureRelation(parsed.id).questionnaires, resource);
          attached = true;
        }
      });

      if (attached) {
        consumedResources.add(resource);
      }
    }

    if (resource.resourceType === 'MedicationDispense') {
      const authorizing = Array.isArray(resource.authorizingPrescription)
        ? resource.authorizingPrescription
        : [];
      let attached = false;
      authorizing.forEach((ref: any) => {
        const parsed = parseReference(ref);
        if (parsed && parsed.type === 'MedicationRequest' && medicationRequestIds.has(parsed.id)) {
          pushUnique(ensureRelation(parsed.id).dispenses, resource);
          attached = true;
        }
      });

      if (attached) {
        consumedResources.add(resource);
      }
    }

    if (resource.resourceType === 'MedicationAdministration') {
      let attached = false;
      if (resource.request?.reference) {
        const parsed = parseReference(resource.request.reference);
        if (parsed && parsed.type === 'MedicationRequest' && medicationRequestIds.has(parsed.id)) {
          pushUnique(ensureRelation(parsed.id).administrations, resource);
          attached = true;
        }
      }

      if (attached) {
        consumedResources.add(resource);
      }
    }
  });

  // Attach QuestionnaireResponse referenced from MedicationRequest.supportingInformation
  resources.forEach((resource) => {
    if (!resource || resource.resourceType !== 'MedicationRequest' || !resource.id) return;
    const supporting = Array.isArray(resource.supportingInformation)
      ? resource.supportingInformation
      : [];
    supporting.forEach((ref: any) => {
      const parsed = parseReference(ref);
      if (!parsed) return;
      const referenced = resourceMap.get(parsed.key);
      if (
        referenced &&
        !isEnteredInError(referenced) &&
        isMedicationReviewQuestionnaire(referenced)
      ) {
        pushUnique(ensureRelation(resource.id).questionnaires, referenced);
        consumedResources.add(referenced);
      }
    });
  });

  // Attach Medication resources to MedicationRequest/MedicationDispense based on medicationReference
  resources.forEach((resource) => {
    if (!resource || !resource.resourceType) return;
    if (isEnteredInError(resource)) return;

    // Handle MedicationRequest with medicationReference
    if (
      resource.resourceType === 'MedicationRequest' &&
      resource.id &&
      resource.medicationReference?.reference
    ) {
      const parsed = parseReference(resource.medicationReference.reference);
      if (parsed && parsed.type === 'Medication') {
        const medicationResource = resourceMap.get(parsed.key);
        if (medicationResource) {
          pushUnique(ensureRelation(resource.id).medications, medicationResource);
          consumedResources.add(medicationResource);
        }
      }
    }

    // Handle MedicationDispense with medicationReference
    if (
      resource.resourceType === 'MedicationDispense' &&
      resource.id &&
      resource.medicationReference?.reference
    ) {
      const parsed = parseReference(resource.medicationReference.reference);
      if (parsed && parsed.type === 'Medication') {
        const medicationResource = resourceMap.get(parsed.key);
        if (medicationResource) {
          pushUnique(ensureRelation(resource.id).medications, medicationResource);
          consumedResources.add(medicationResource);
        }
      }
    }
  });

  // Attach QuestionnaireResponse (Q0007) based on answer references to MedicationRequest/MedicationDispense
  resources.forEach((resource) => {
    if (!resource || resource.resourceType !== 'QuestionnaireResponse') return;
    if (!isMedicationReviewQuestionnaire(resource)) return;

    // Check if already attached via basedOn or supportingInformation
    if (consumedResources.has(resource)) return;

    // Search in item[].answer[].valueReference.reference for MedicationRequest/MedicationDispense references
    const findMedicationReferences = (items: any[]): string[] => {
      const refs: string[] = [];
      items.forEach((item: any) => {
        if (item.answer && Array.isArray(item.answer)) {
          item.answer.forEach((answer: any) => {
            if (answer.valueReference?.reference) {
              const ref = answer.valueReference.reference;
              if (
                typeof ref === 'string' &&
                (ref.startsWith('MedicationRequest/') || ref.startsWith('MedicationDispense/'))
              ) {
                refs.push(ref);
              }
            }
          });
        }
        if (item.item && Array.isArray(item.item)) {
          refs.push(...findMedicationReferences(item.item));
        }
      });
      return refs;
    };

    const items = Array.isArray(resource.item) ? resource.item : [];
    const medicationRefs = findMedicationReferences(items);

    let attached = false;
    medicationRefs.forEach((ref: string) => {
      const parsed = parseReference(ref);
      if (!parsed) return;

      if (parsed.type === 'MedicationRequest' && medicationRequestIds.has(parsed.id)) {
        pushUnique(ensureRelation(parsed.id).questionnaires, resource);
        attached = true;
      } else if (parsed.type === 'MedicationDispense' && medicationDispenseIds.has(parsed.id)) {
        // For MedicationDispense, we need to create a similar relation structure
        if (!medRelations[parsed.id]) {
          medRelations[parsed.id] = {
            questionnaires: [],
            dispenses: [],
            medications: [],
            administrations: [],
          };
        }
        pushUnique(medRelations[parsed.id].questionnaires, resource);
        attached = true;
      }
    });

    if (attached) {
      consumedResources.add(resource);
    }
  });

  const SOAP_SORT_ORDER = '__soapSortOrder';
  const SOAP_BUNDLE_INDEX = '__soapBundleIndex';

  const subsectionRank = (list: any[]) => {
    let minO = Number.POSITIVE_INFINITY;
    let minB = Number.POSITIVE_INFINITY;
    for (const item of list) {
      const o = (item as any)[SOAP_SORT_ORDER] ?? 0;
      const b = (item as any)[SOAP_BUNDLE_INDEX] ?? 0;
      if (o < minO || (o === minO && b < minB)) {
        minO = o;
        minB = b;
      }
    }
    return {
      minO: Number.isFinite(minO) ? minO : 0,
      minB: Number.isFinite(minB) ? minB : 0,
    };
  };

  resources.forEach((resource, bundleIndex) => {
    if (!resource || !resource.resourceType) {
      return;
    }

    if (consumedResources.has(resource)) {
      return;
    }

    if (skipTypes.has(resource.resourceType)) {
      return;
    }

    // Omit erroneous clinical rows from SOAP and from Other Resource(s)
    if (isEnteredInError(resource)) {
      return;
    }

    // SPRI: excluded from SOAP and from "Other Resource(s)" list
    if (resource.resourceType === 'ServiceRequest' && isSuratPerintahRawatInap(resource)) {
      return;
    }

    const categorized = categorizeResource(resource, encounter);
    if (categorized) {
      const { section, subsection, resource: res, order } = categorized;

      // IMPORTANT: don't mutate the original bundle resource objects.
      // Attach UI-only helper fields on a safe shallow clone when needed.
      const related = res?.id ? medRelations[res.id] : undefined;
      const resForGroup =
        (res.resourceType === 'MedicationRequest' ||
          res.resourceType === 'MedicationDispense' ||
          res.resourceType === 'MedicationAdministration') &&
        related
          ? { ...res, __relatedMedicationResources: related }
          : res;

      (resForGroup as any)[SOAP_SORT_ORDER] = order;
      (resForGroup as any)[SOAP_BUNDLE_INDEX] = bundleIndex;
      if (!grouped[section][subsection]) {
        grouped[section][subsection] = [];
      }
      grouped[section][subsection].push(resForGroup);
    } else {
      uncategorizedResources.push(resource);
    }
  });

  (['S', 'O', 'A', 'P'] as const).forEach((section) => {
    const rec = grouped[section];

    if (rec['Family History'] && Array.isArray(rec['Family History'])) {
      rec['Family History'] = deduplicateFamilyHistory(rec['Family History']);
    }

    Object.values(rec).forEach((list) => {
      list.sort((a, b) => {
        const oa = (a as any)[SOAP_SORT_ORDER] ?? 0;
        const ob = (b as any)[SOAP_SORT_ORDER] ?? 0;
        if (oa !== ob) {
          return oa - ob;
        }
        return ((a as any)[SOAP_BUNDLE_INDEX] ?? 0) - ((b as any)[SOAP_BUNDLE_INDEX] ?? 0);
      });
    });

    // Subsection headings follow Object.entries() insertion order; reorder buckets by
    // minimum resource `order` (then earliest bundle index) so e.g. Diagnosa Kunjungan (0)
    // appears before Diagnosa (1).
    const sortedSubsections = Object.entries(rec).sort(([nameA, listA], [nameB, listB]) => {
      const { minO: oa, minB: ba } = subsectionRank(listA);
      const { minO: ob, minB: bb } = subsectionRank(listB);
      if (oa !== ob) {
        return oa - ob;
      }
      if (ba !== bb) {
        return ba - bb;
      }
      return nameA.localeCompare(nameB);
    });

    const reordered: Record<string, any[]> = {};
    sortedSubsections.forEach(([k, v]) => {
      reordered[k] = v;
    });
    grouped[section] = reordered;

    sortedSubsections.forEach(([, list]) => {
      list.forEach((item) => {
        delete (item as any)[SOAP_SORT_ORDER];
        delete (item as any)[SOAP_BUNDLE_INDEX];
      });
    });
  });

  return {
    grouped,
    otherResources: uncategorizedResources,
  };
}
