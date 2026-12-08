import { useRef, useState, useCallback } from 'react';

import { useIceClient } from '~/provider/ice-kit-provider';

import { findAcsnIdentifierInServiceRequest } from '../utils/dicom-helpers';

type UseImagingStudyCacheOptions = {
  fetchImagingStudiesByIdentifier?: (system: string, value: string) => Promise<any[]>;
  fetchObservationsForStudy?: (studyId: string, patientId: string) => Promise<any[]>;
  fetchDiagnosticReportsForStudy?: (studyId: string, patientId: string) => Promise<any[]>;
};

/**
 * Creates a unique key from ACSN identifier to prevent duplicate fetches
 */
function createAcsnKey(system: string, value: string): string {
  return `${system}|${value}`;
}

export function useImagingStudyCache(options: UseImagingStudyCacheOptions = {}) {
  const {
    fetchImagingStudiesByIdentifier: customFetchImagingStudiesByIdentifier,
    fetchObservationsForStudy: customFetchObservationsForStudy,
    fetchDiagnosticReportsForStudy: customFetchDiagnosticReportsForStudy,
  } = options;
  const client = useIceClient();

  // Cache for ImagingStudy fetched externally per encounter (keyed by encounter id)
  const [imagingStudyCache, setImagingStudyCache] = useState<Record<string, any[]>>({});
  const [imagingStudyLoading, setImagingStudyLoading] = useState<Record<string, boolean>>({});

  // Cache for observations & diagnosticReports per study id
  const [studyObservationsCache, setStudyObservationsCache] = useState<Record<string, any[]>>({});
  const [studyReportsCache, setStudyReportsCache] = useState<Record<string, any[]>>({});
  const [studyFetchLoading, setStudyFetchLoading] = useState<Record<string, boolean>>({});

  // Track which ACSN identifiers have been fetched or are in-flight to prevent duplicate calls
  const acsnFetchStatusRef = useRef<Record<string, 'fetching' | 'fetched'>>({});

  // Default fetch function using API
  const defaultFetchImagingStudiesByIdentifier = useCallback(
    async (system: string, value: string) => {
      if (!system || !value) return [];
      try {
        const studies = await client.getImagingStudiesByIdentifier({ system, value });
        return Array.isArray(studies) ? studies : [];
      } catch (err) {
        console.error('Error fetching ImagingStudy via backend identifier API', err);
        return [];
      }
    },
    [client]
  );

  const defaultFetchObservationsForStudy = useCallback(
    async (studyId: string, patientId: string) => {
      if (!studyId || !patientId) return [];
      // Temporarily disabled to avoid hardcoded URLs
      // Should be implemented via backend API endpoint
      return [];
    },
    []
  );

  const defaultFetchDiagnosticReportsForStudy = useCallback(
    async (studyId: string, patientId: string) => {
      if (!studyId || !patientId) return [];
      // Temporarily disabled to avoid hardcoded URLs
      // Should be implemented via backend API endpoint
      return [];
    },
    []
  );

  const fetchImagingStudiesByIdentifier =
    customFetchImagingStudiesByIdentifier || defaultFetchImagingStudiesByIdentifier;
  const fetchObservationsForStudy =
    customFetchObservationsForStudy || defaultFetchObservationsForStudy;
  const fetchDiagnosticReportsForStudy =
    customFetchDiagnosticReportsForStudy || defaultFetchDiagnosticReportsForStudy;

  // Called to load imaging studies & then observations & reports for each imaging study found for a given SR+encounter
  const loadStudiesAndRelatedDataForSR = useCallback(
    async (sr: any, encounterKey: string, patientId: string) => {
      if (!sr || !encounterKey) return;

      // Get the raw ServiceRequest resource
      const srResource = sr.raw || sr;
      const acsn = findAcsnIdentifierInServiceRequest(srResource);

      if (!acsn) {
        // If SR has no ACSN identifier, nothing to query externally
        return;
      }

      // Create unique key from ACSN identifier to prevent duplicate fetches
      const acsnKey = createAcsnKey(acsn.system, acsn.value);

      // Check if we've already fetched or are currently fetching this ACSN identifier
      const fetchStatus = acsnFetchStatusRef.current[acsnKey];
      if (fetchStatus === 'fetching') {
        return;
      }

      if (fetchStatus === 'fetched') {
        // Already fetched, but we still need to ensure it's in the cache for this encounter
        // Check if studies exist in cache and add to encounter if needed
        setImagingStudyCache((prev) => {
          const existing = prev[encounterKey] || [];
          // Try to find studies that match this ACSN from other encounters
          const allCachedStudies = Object.values(prev).flat();
          const matchingStudies = allCachedStudies.filter((study: any) => {
            const studyAcsn = study.identifier?.find(
              (id: any) => id.system === acsn.system && id.value === acsn.value
            );
            return !!studyAcsn;
          });

          // Add matching studies to this encounter's cache if not already present
          const newStudies = matchingStudies.filter(
            (study: any) => !existing.some((existingStudy: any) => existingStudy.id === study.id)
          );

          if (newStudies.length > 0) {
            return { ...prev, [encounterKey]: [...existing, ...newStudies] };
          }
          return prev;
        });
        return;
      }

      // Mark as fetching to prevent duplicate requests
      acsnFetchStatusRef.current[acsnKey] = 'fetching';
      const cacheKey = encounterKey;
      setImagingStudyLoading((prev) => ({ ...prev, [cacheKey]: true }));

      try {
        const studies = await fetchImagingStudiesByIdentifier(acsn.system, acsn.value);
        // Mark as fetched
        acsnFetchStatusRef.current[acsnKey] = 'fetched';

        // store studies in cache
        if (studies && studies.length) {
          // Avoid duplicates by checking if study already exists in cache
          setImagingStudyCache((prev) => {
            const existing = prev[cacheKey] || [];
            const newStudies = studies.filter(
              (newStudy: any) =>
                !existing.some((existingStudy: any) => existingStudy.id === newStudy.id)
            );
            return { ...prev, [cacheKey]: [...existing, ...newStudies] };
          });

          // for each study, fetch related Observations & DiagnosticReports (and cache)
          for (const st of studies) {
            const studyId = st.id; // uuid resource ID
            if (!studyId) continue;

            // avoid duplicate fetch
            setStudyFetchLoading((prev) => {
              if (prev[studyId]) return prev;
              return { ...prev, [studyId]: true };
            });

            try {
              const [obsList, drList] = await Promise.all([
                fetchObservationsForStudy(studyId, patientId),
                fetchDiagnosticReportsForStudy(studyId, patientId),
              ]);
              setStudyObservationsCache((prev) => ({ ...prev, [studyId]: obsList }));
              setStudyReportsCache((prev) => ({ ...prev, [studyId]: drList }));
            } finally {
              setStudyFetchLoading((prev) => ({ ...prev, [studyId]: false }));
            }
          }
        } else {
          setImagingStudyCache((prev) => ({ ...prev, [cacheKey]: [] }));
        }
      } catch (err) {
        console.error('Error loading ImagingStudy for ServiceRequest:', err);
        // On error, remove from fetch status so it can be retried
        delete acsnFetchStatusRef.current[acsnKey];
      } finally {
        setImagingStudyLoading((prev) => ({ ...prev, [cacheKey]: false }));
      }
    },
    [fetchImagingStudiesByIdentifier, fetchObservationsForStudy, fetchDiagnosticReportsForStudy]
  );

  return {
    // Cache state
    imagingStudyCache,
    studyObservationsCache,
    studyReportsCache,
    // Loading state
    imagingStudyLoading,
    studyFetchLoading,
    // Actions
    loadStudiesAndRelatedDataForSR,
  };
}
