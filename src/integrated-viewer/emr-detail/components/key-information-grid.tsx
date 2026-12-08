import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

import { useDiagnosisExtraction } from '../hooks/use-diagnosis-extraction';
import { getResourcesByType, getCodeableConceptDisplay } from '../../utils';
import {
  PatientInfoCard,
  EncounterInfoCard,
  ChiefComplaintCard,
  ClinicalSummaryCard,
  AdmissionDiagnosisCard,
  DischargeDiagnosisCard,
} from '../cards';

type KeyInformationGridProps = {
  encounterResource: any;
  entries: any[];
};

export function KeyInformationGrid({ encounterResource, entries }: KeyInformationGridProps) {
  const t = useLabels();
  // Extract patient information
  const patientSubject = encounterResource?.subject;
  const patientId = patientSubject?.reference ? patientSubject.reference.split('/').pop() : null;
  const patientName = patientSubject?.display || patientSubject?.reference || '—';

  // Extract encounter information
  const encounterStart = encounterResource?.period?.start;
  const encounterEnd = encounterResource?.period?.end;
  const encounterClass = getCodeableConceptDisplay(encounterResource?.class, '—');
  const serviceProvider =
    encounterResource?.serviceProvider?.display ||
    encounterResource?.serviceProvider?.reference ||
    '—';

  // Extract location information
  const locations = encounterResource?.location || [];
  const locationDisplay =
    locations.length > 0
      ? locations
          .map((loc: any) => loc.location?.display || loc.location?.reference || '—')
          .join(', ')
      : '—';

  // Calculate LOS (Length of Stay)
  const { los, losHours } = useMemo(() => {
    let calculatedLos: string | number | null = null;
    let calculatedLosHours: number | null = null;
    if (encounterStart && encounterEnd) {
      const start = new Date(encounterStart);
      const end = new Date(encounterEnd);
      const diffTime = end.getTime() - start.getTime();
      calculatedLosHours = Math.floor(diffTime / (1000 * 60 * 60));
      if (calculatedLosHours >= 24) {
        calculatedLos = Math.floor(calculatedLosHours / 24);
      } else {
        calculatedLos = `${calculatedLosHours} ${t('emr.docs.hours', 'jam')}`;
      }
    } else if (encounterResource?.length) {
      calculatedLos = encounterResource.length.value || encounterResource.length;
    }
    return { los: calculatedLos, losHours: calculatedLosHours };
  }, [encounterStart, encounterEnd, encounterResource?.length]);

  // Helper function to resolve condition reference
  const resolveCondition = (ref: string) => {
    if (!ref) return null;
    const conditionId = ref.split('/').pop();
    const condition = entries.find(
      (r: any) =>
        r && r.resourceType === 'Condition' && (r.id === conditionId || r.id?.endsWith(conditionId))
    );
    return condition;
  };

  // Extract and categorize diagnoses using hook
  const {
    admissionDiagnoses,
    chiefComplaints,
    primaryDiagnoses,
    secondaryDiagnoses,
    dischargeDiagnoses,
    finalDischargeDiagnoses,
  } = useDiagnosisExtraction(encounterResource?.diagnosis);

  // Extract key resources for summary
  // Extract key resources for summary
  const memoizedKeyResources = useMemo(() => {
    const procedures = getResourcesByType(entries, 'Procedure');
    const medicationRequests = getResourcesByType(entries, 'MedicationRequest');
    const serviceRequests = getResourcesByType(entries, 'ServiceRequest');
    const observations = getResourcesByType(entries, 'Observation');
    const vitalSignObservations = observations.filter(
      (o: any) =>
        o.category?.[0]?.coding?.[0]?.code === 'vital-signs' ||
        (o.category?.[0]?.coding?.[0]?.display || '').toLowerCase().includes('vital')
    );
    return {
      allProcedures: procedures,
      allMedicationRequests: medicationRequests,
      allServiceRequests: serviceRequests,
      vitalSigns: vitalSignObservations,
    };
  }, [entries]);

  const { allProcedures, allMedicationRequests, allServiceRequests, vitalSigns } =
    memoizedKeyResources;

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, color: 'primary.dark' }}>
        {t('emr.docs.keyInformationTitle', 'Informasi Kunci untuk DPJP & Verifikator Klaim')}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          gap: 2,
        }}
      >
        <PatientInfoCard patientName={patientName} patientId={patientId} />

        <EncounterInfoCard
          encounterClass={encounterClass}
          encounterStart={encounterStart}
          encounterEnd={encounterEnd}
          los={los}
          losHours={losHours}
          locationDisplay={locationDisplay}
          serviceProvider={serviceProvider}
        />

        <AdmissionDiagnosisCard
          diagnoses={admissionDiagnoses}
          resolveCondition={resolveCondition}
        />

        <ChiefComplaintCard complaints={chiefComplaints} resolveCondition={resolveCondition} />

        <DischargeDiagnosisCard
          primaryDiagnoses={primaryDiagnoses}
          secondaryDiagnoses={secondaryDiagnoses}
          dischargeDiagnoses={dischargeDiagnoses}
          finalDischargeDiagnoses={finalDischargeDiagnoses}
          resolveCondition={resolveCondition}
        />

        <ClinicalSummaryCard
          proceduresCount={allProcedures.length}
          medicationRequestsCount={allMedicationRequests.length}
          serviceRequestsCount={allServiceRequests.length}
          vitalSignsCount={vitalSigns.length}
        />
      </Box>
    </Box>
  );
}
