const enc = encodeURIComponent;

export const endpoints = {
  encounterEverything: (id: string) => `/fhir/Encounter/${id}/$everything`,
  claimDetail: (sep: string) => `/claims/${sep}/detail`,
  patient: (id: string) => `/fhir/patient/${id}`,
  encounters: '/fhir/encounter',
  coverageEligibilityResponse: '/fhir/CoverageEligibilityResponse',
  history: (type: string, id: string) => `/fhir/${enc(type)}/${enc(id)}/_history`,
  version: (type: string, id: string, vid: string) =>
    `/fhir/${enc(type)}/${enc(id)}/_history/${enc(vid)}`,
  provenance: (type: string, id: string) => `/fhir/${enc(type)}/${enc(id)}/provenance`,
  provenanceSearch: '/fhir/Provenance',
  imagingStudy: '/imaging-study',
  imagingStudyRendered: '/imaging-study/rendered',
  imagingStudyDicom: '/imaging-study/dicom',
  dicomWeb: '/imaging-study/dicom-web',
} as const;
