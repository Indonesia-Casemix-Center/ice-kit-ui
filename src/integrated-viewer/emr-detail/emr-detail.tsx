import { memo, lazy, useState, Suspense, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { useLabels } from '~/provider/ice-kit-provider';
import { ViewJsonProvider } from '~/integrated-viewer/contexts/view-json-context';

import { SoapCard } from './components/soap-card';
import { SPRICards } from './components/spri-card';
import { ResumeCards } from './components/resume-card';
import { SepSectionCard } from './components/sep-card';

const DicomViewer = lazy(() =>
  import('./components/dicom-viewer').then((m) => ({ default: m.DicomViewer }))
);
import { EncounterCards } from './components/encounter-card';
import { IcuCardexChart } from './components/icu-cardex-chart';
import { ResourceActionsMenu } from './components/renderers/resource-actions-menu';
import { useEncounterEverythingContext } from '../contexts/integrated-viewer-context';
import {
  OtherDocumentsCard,
  isDocImagingStudyWithoutServiceRequest,
} from './components/other-documents-card';
import {
  isEnteredInError,
  groupResourcesBySOAP,
  isEmergencyEncounter,
  isInpatientEncounter,
  extractStudyUidFromIdentifier,
} from '../utils';

type EmrDetailProps = {
  encounters: any[];
  claimDetail?: any;
  /** Opens the shared raw JSON drawer (must live outside this tree so opening it does not re-parse all encounters). */
  onOpenRaw: (payload: any) => void;
  imagingStudyCache?: Record<string, any[]>;
  studyObservationsCache?: Record<string, any[]>;
  studyReportsCache?: Record<string, any[]>;
  onOpenDicom?: (imagingStudyRes: any) => void;
};

function EmrDetailComponent({
  encounters,
  claimDetail,
  onOpenRaw: handleOpenRaw,
  imagingStudyCache: externalImagingStudyCache = {},
  studyObservationsCache: externalStudyObservationsCache = {},
  studyReportsCache: externalStudyReportsCache = {},
  onOpenDicom: externalOnOpenDicom,
}: EmrDetailProps) {
  const t = useLabels();
  const { resourceHistoryPanel } = useEncounterEverythingContext();

  // DICOM viewer state
  const [dicomModalOpen, setDicomModalOpen] = useState(false);
  const [dicomStudy, setDicomStudy] = useState<any | null>(null);
  const [dicomSeriesIndex, setDicomSeriesIndex] = useState(0);
  const [dicomInstanceIndex, setDicomInstanceIndex] = useState(0);
  const [dicomSeriesThumbnails, setDicomSeriesThumbnails] = useState<Record<number, string>>({});

  // Use external caches if provided, otherwise use empty defaults
  const imagingStudyCache = externalImagingStudyCache;
  const studyObservationsCache = externalStudyObservationsCache;
  const studyReportsCache = externalStudyReportsCache;

  // DICOM viewer handlers (simplified - full implementation would be in a hook)
  // Use external handler if provided (from context), otherwise use local state
  const openDicomModal = useCallback(
    (imagingStudyRes: any) => {
      if (externalOnOpenDicom) {
        externalOnOpenDicom(imagingStudyRes);
        return;
      }
      const res = imagingStudyRes || null;
      setDicomSeriesThumbnails({});
      setDicomStudy(res);
      setDicomSeriesIndex(0);
      setDicomInstanceIndex(0);
      setDicomModalOpen(true);
    },
    [externalOnOpenDicom]
  );

  const closeDicomModal = useCallback(() => {
    setDicomModalOpen(false);
    setDicomSeriesThumbnails({});
    setTimeout(() => {
      setDicomStudy(null);
      setDicomSeriesIndex(0);
      setDicomInstanceIndex(0);
    }, 200);
  }, []);

  const handleSeriesChange = useCallback((index: number) => {
    setDicomSeriesIndex(index);
    setDicomInstanceIndex(0);
  }, []);

  const handleInstanceChange = useCallback((index: number) => {
    setDicomInstanceIndex(index);
  }, []);

  if (!encounters || encounters.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="body2" color="text.secondary">
          {t('viewer.noEncountersFound', 'No encounters found')}
        </Typography>
      </Box>
    );
  }

  return (
    <ViewJsonProvider
      value={{
        onOpenRaw: handleOpenRaw,
        onOpenHistory: resourceHistoryPanel.openHistory,
      }}
    >
      <Box>
        <SepSectionCard resources={encounters} claimDetail={claimDetail} />

        {encounters.map((encEverything, idx) => {
          const bundleEntries = Array.isArray((encEverything as any).entry)
            ? (encEverything as any).entry
            : [];
          const entries = bundleEntries.map((e: any) => e.resource || e);

          const encounterResource =
            entries.find((r: any) => r && r.resourceType === 'Encounter') || encEverything;
          const encounterKey = encounterResource?.id || `enc-${idx}`;

          const cachedStudies = imagingStudyCache[encounterKey] || [];

          // Combine entries with cached imaging studies
          const allResources = [...entries];
          cachedStudies.forEach((study: any) => {
            if (!allResources.find((r: any) => r.id === study.id)) {
              allResources.push(study);
            }
          });

          // Separate DOC modality ImagingStudy resources without basedOn ServiceRequest for "Dokumen Lainnya" section
          // Keep entered-in-error studies in allResources (bundle context); omit them from the card list only.
          const docOtherStudies = allResources.filter(
            (r) => isDocImagingStudyWithoutServiceRequest(r) && !isEnteredInError(r)
          );
          const filteredResources = allResources.filter(
            (r) => !isDocImagingStudyWithoutServiceRequest(r)
          );

          const { grouped: finalSoapGrouped, otherResources } = groupResourcesBySOAP(
            filteredResources,
            encounterResource
          );

          // console.log(encEverything);

          return (
            <Box id={`encounter-section-${idx}`} key={encounterKey} sx={{ mb: 3 }}>
              <Box id={`enc-detail-${idx}`}>
                <EncounterCards resources={encEverything} />
              </Box>

              {(isInpatientEncounter(encounterResource) ||
                isEmergencyEncounter(encounterResource)) && (
                <Box id={`enc-spri-${idx}`}>
                  <SPRICards resources={encEverything} onOpenRaw={handleOpenRaw} />
                </Box>
              )}

              <Box id={`enc-resume-${idx}`}>
                <ResumeCards resources={encEverything} encounterIdx={idx} />
              </Box>

              <Box id={`enc-cardex-${idx}`}>
                <IcuCardexChart resources={encEverything} />
              </Box>

              {/* {composition && (
                <CompositionCard
                  composition={composition}
                  compositionParsed={compositionParsed}
                  encounterResource={encounterResource}
                  entries={entries}
                  bundleEntries={bundleEntries}
                  onViewProvenance={handleViewProvenance}
                />
              )} */}

              {/* SOAP-organized Clinical Data */}
              <Box id={`enc-soap-${idx}`}>
                <Card sx={{ mb: 2, borderRadius: 2 }}>
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Box>
                        <Typography variant="h4" color="primary">
                          {t('viewer.soapClinicalDocumentation', 'SOAP Clinical Documentation')}
                        </Typography>
                      </Box>
                      <ResourceActionsMenu payload={encEverything} />
                    </Box>

                    <SoapCard
                      soapGrouped={finalSoapGrouped}
                      otherResources={otherResources}
                      everything={allResources}
                      options={{
                        onOpenDicom: openDicomModal,
                        studyObservationsCache,
                        studyReportsCache,
                        extractStudyUid: extractStudyUidFromIdentifier,
                      }}
                    />
                  </CardContent>
                </Card>
              </Box>

              {docOtherStudies.length > 0 && (
                <Box id={`enc-other-docs-${idx}`}>
                  <OtherDocumentsCard
                    imagingStudies={docOtherStudies}
                    everything={allResources}
                    options={{
                      onOpenDicom: openDicomModal,
                      studyObservationsCache,
                      studyReportsCache,
                      extractStudyUid: extractStudyUidFromIdentifier,
                    }}
                  />
                </Box>
              )}
            </Box>
          );
        })}

        {/* Only render DICOM viewer if not using external handler (backward compatibility) */}
        {!externalOnOpenDicom && (
          <Suspense fallback={null}>
            <DicomViewer
              open={dicomModalOpen}
              study={dicomStudy}
              seriesIndex={dicomSeriesIndex}
              instanceIndex={dicomInstanceIndex}
              seriesThumbnails={dicomSeriesThumbnails}
              onClose={closeDicomModal}
              onSeriesChange={handleSeriesChange}
              onInstanceChange={handleInstanceChange}
            />
          </Suspense>
        )}
      </Box>
    </ViewJsonProvider>
  );
}

export const EmrDetail = memo(EmrDetailComponent);
