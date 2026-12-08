/**
 * SatuSehat / Kemkes terminology URLs and codes reused across FHIR mapping and UI.
 */

/** Base URL for Kemkes `code.coding.system` (e.g. TK*, spri). */
export const KEMKES_TERMINOLOGY_SYSTEM = 'http://terminology.kemkes.go.id';

/** ClinicalImpression: rasional klinis (SOAP Assessment narrative). */
export const CLINICAL_IMPRESSION_ASSESSMENT_CODE = 'TK000056';

/** ServiceRequest: Surat Perintah Rawat Inap. */
export const KEMKES_SPRI_REQUEST_CODE = 'spri';

/** Observation (Kemkes clinical-term): Surat Pengantar Rujukan; often paired with HL7 category `survey`. */
export const KEMKES_SURAT_PENGANTAR_RUJUKAN_OBSERVATION_CODE = 'OC000034';
