import type { FHIRComposition } from '~/shared/types/fhir';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Card, Divider, Collapse, IconButton, CardContent } from '@mui/material';

import { Tag, Icon, DateTime } from '~/ui';
import { fDate } from '~/shared/format-time';
import { useLabels } from '~/provider/ice-kit-provider';

import { AnesthesiaCard } from './anesthesia-card';
import { MedicationTable } from './medication-table';
import { SurgicalNoteCard } from './surgical-note-card';
import { DeliveryNoteCard } from './delivery-note-card';
import { ProcedureNoteCard } from './procedure-note-card';
import { DocumentTteSection } from './document-tte-section';
import { DeathCertificateCard } from './death-certificate-card';
import { CompositionDocTypeRow } from './composition-doc-type-row';
import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import { buildResumeMedications } from '../../utils/resume-medications';
import { ResourceRenderer, CompositionSectionRenderer } from './resource-renderer';
import {
  lookupRefResource,
  findSectionObject,
  getResourcesByType,
  getPractitionerName,
  findSectionReferences,
  getEncounterIdFromResources,
} from '../../utils/fhir-helpers';

export type ResumeCardsProps = {
  resources: any;
  encounterIdx?: number;
  /** When false, hides the resource actions menu (e.g. historical version view). */
  showActions?: boolean;
  /** Initial expand state for each resume card. */
  defaultExpanded?: boolean;
};

// Map composition type codes to resume titles
const RESUME_TITLE_BY_COMPOSITION_TYPE: Record<string, string> = {
  '97663-9': 'Resume Medis IGD',
  '75500-9': 'Resume Triage',
  '34105-7': 'Resume Medis Rawat Inap',
  '88645-7': 'Resume Medis Rawat Jalan',
  '11504-8': 'Laporan Operasi',
  '28570-0': 'Laporan Tindakan',
  '84062-9': 'Laporan Anestesi',
  '57057-2': 'Laporan Persalinan',
  '64297-5': 'Sertifikat Medis Penyebab Kematian',
  // Add more mappings as needed
};

// Helper function to render resources with descending date sorting and grouping by date if spanning > 1 day
function renderDatedResources(items: any[], allResources: any[]) {
  const getResourceDate = (r: any) =>
    r.authoredOn || r.effectiveDateTime || r.effectivePeriod?.start || r.dateAsserted || null;

  const sortedItems = [...items].sort((a, b) => {
    const rawDateA = getResourceDate(a);
    const rawDateB = getResourceDate(b);
    const dateA = rawDateA ? new Date(rawDateA).getTime() : 0;
    const dateB = rawDateB ? new Date(rawDateB).getTime() : 0;
    return dateB - dateA;
  });

  const dates = sortedItems
    .map((r) => {
      const d = getResourceDate(r);
      return d ? fDate(d) : null;
    })
    .filter(Boolean);
  const uniqueDates = Array.from(new Set(dates));
  const spansMoreThanOneDay = uniqueDates.length > 1;

  if (spansMoreThanOneDay) {
    const grouped: Record<string, any[]> = {};
    sortedItems.forEach((r) => {
      const d = getResourceDate(r);
      const dateKey = d ? fDate(d) : 'Unknown Date';
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(r);
    });

    return Object.entries(grouped).map(([dateKey, groupResources]) => (
      <Box key={dateKey} sx={{ mb: 1.5, pl: 2 }}>
        <Typography
          variant="subtitle2"
          sx={{ mt: 1.5, mb: 0.5, fontWeight: 600, color: 'text.secondary' }}
        >
          {dateKey}
        </Typography>
        {groupResources.map((ci: any, idx: number) => (
          <Box key={ci.id || `${dateKey}-${idx}`}>
            <ResourceRenderer
              showCaptions={idx <= 0}
              isOdd={idx % 2 === 1}
              resource={ci}
              everything={allResources}
            />
          </Box>
        ))}
      </Box>
    ));
  }

  return sortedItems.map((ci: any, idx: number) => (
    <Box key={ci.id || idx}>
      <ResourceRenderer
        showCaptions={idx <= 0}
        isOdd={idx % 2 === 1}
        resource={ci}
        everything={allResources}
      />
    </Box>
  ));
}

function renderMedicationSection(
  { rows, others }: ReturnType<typeof buildResumeMedications>,
  showAdministration: boolean,
  allResources: any,
  noDataLabel: string
) {
  if (rows.length === 0 && others.length === 0) {
    return (
      <Box sx={{ px: 2, py: 2 }}>
        <Tag color="default">{noDataLabel}</Tag>
      </Box>
    );
  }

  return (
    <>
      {rows.length > 0 && (
        <MedicationTable
          rows={rows}
          everything={allResources}
          showAdministration={showAdministration}
        />
      )}
      {others.length > 0 && renderDatedResources(others, allResources)}
    </>
  );
}

export function ResumeCards({
  resources,
  encounterIdx = 0,
  showActions = true,
  defaultExpanded = false,
}: ResumeCardsProps) {
  const t = useLabels();
  const compositionsToRender = getResourcesByType(resources, 'Composition') as FHIRComposition[];
  const encounterId = getEncounterIdFromResources(resources) ?? '';
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const bundleEntries = Array.isArray(resources?.entry) ? resources.entry : [];
  const encounterResources = bundleEntries.map(
    (entry: { resource?: unknown }) => entry.resource ?? entry
  );

  // Check if compositionsToRender is empty
  if (compositionsToRender.length === 0) {
    return (
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ position: 'relative' }}>
          <Box sx={{ px: 2, py: 2 }}>
            <Tag startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />} color="error">
              {t('emr.docs.resumeNotFound', 'Resume Medis tidak ditemukan')}
            </Tag>
          </Box>
        </CardContent>
      </Card>
    );
  }

  // Sort compositions: Resumes first, then Reports (ordered: Operasi, Persalinan, Tindakan, Anestesi). Within groups, sort descending by date.
  const sortedCompositions = [...compositionsToRender].sort((a, b) => {
    const codeA = a.type?.coding?.[0]?.code;
    const codeB = b.type?.coding?.[0]?.code;
    const reportOrderMap: Record<string, number> = {
      '11504-8': 1, // Laporan Operasi
      '57057-2': 2, // Laporan Persalinan
      '28570-0': 3, // Laporan Tindakan
      '84062-9': 4, // Laporan Anestesi
    };
    const isReportA = codeA ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeA) : false;
    const isReportB = codeB ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeB) : false;

    if (isReportA !== isReportB) {
      return isReportA ? 1 : -1;
    }

    if (isReportA && isReportB && codeA && codeB) {
      const orderA = reportOrderMap[codeA];
      const orderB = reportOrderMap[codeB];
      if (orderA !== orderB) {
        return orderA - orderB;
      }
    }

    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;
    return dateB - dateA; // Descending order
  });

  return (
    <Box>
      {sortedCompositions.map((composition, index) => {
        const compositionId = composition.id || `composition-${index}`;
        const expanded = expandedMap[compositionId] ?? defaultExpanded;

        const toggleExpanded = () => {
          setExpandedMap((prev) => ({
            ...prev,
            [compositionId]: !(prev[compositionId] ?? false),
          }));
        };

        // Get author information
        const author = composition.author?.[0];

        // Get hospital course narrative
        const hospitalCourseNarrativeObj = findSectionObject(
          composition,
          '8648-8',
          'http://loinc.org'
        );

        // Get chief complaints references
        const chiefComplaintRef = [
          ...findSectionReferences(composition, '10154-3', 'http://loinc.org'),
        ];

        const problemListRef = [
          ...findSectionReferences(composition, '11450-4', 'http://loinc.org'),
        ];

        const historyOfPresentRef = [
          ...findSectionReferences(composition, '10164-2', 'http://loinc.org'),
          ...findSectionReferences(composition, '312850006', 'http://snomed.info/sct'),
        ];

        const historyOfPastRef = [
          ...findSectionReferences(composition, '11348-0', 'http://loinc.org'),
        ];

        const allergyRef = [...findSectionReferences(composition, '48765-2', 'http://loinc.org')];

        const dischargeDiagnosisNarrativeRef = [
          ...findSectionReferences(composition, '78375-3', 'http://loinc.org'),
        ];

        const vitalSignRef = findSectionReferences(composition, '8716-3', 'http://loinc.org');
        const conciousnessRef = findSectionReferences(composition, '11283-9', 'http://loinc.org');
        const assessmentRef = [
          ...findSectionReferences(composition, '51848-0', 'http://loinc.org'),
          ...findSectionReferences(composition, '97667-0', 'http://loinc.org'),
        ];
        const proceduresRef = [
          ...findSectionReferences(composition, '47519-4', 'http://loinc.org'),
          ...findSectionReferences(composition, 'TK000005', 'http://terminology.kemkes.go.id'),
        ];
        const resourceProcedures = proceduresRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const laboratoryRef = findSectionReferences(composition, '11502-2', 'http://loinc.org');
        const familyHistoryRef = findSectionReferences(composition, '10157-6', 'http://loinc.org');
        const medicationHistoryRef = findSectionReferences(
          composition,
          '10160-0',
          'http://loinc.org'
        );
        const headToToeRef = findSectionReferences(composition, '10187-3', 'http://loinc.org');
        const functionalStatusRef = findSectionReferences(
          composition,
          '47420-5',
          'http://loinc.org'
        );
        const radiologyRef = findSectionReferences(composition, '18782-3', 'http://loinc.org');
        const educationRef = findSectionReferences(composition, '34895-3', 'http://loinc.org');
        const medsOnAdmissionRef = findSectionReferences(
          composition,
          '42346-7',
          'http://loinc.org'
        );
        const medsDischargeRef = findSectionReferences(composition, '75311-1', 'http://loinc.org');
        const planOfCareRef = findSectionReferences(composition, '18776-5', 'http://loinc.org');
        const dischargeDietRef = findSectionReferences(composition, '42344-2', 'http://loinc.org');
        const leaveHospitalRef = findSectionReferences(composition, '10184-0', 'http://loinc.org');
        const dischargeInstructionsRef = findSectionReferences(
          composition,
          '8653-8',
          'http://loinc.org'
        );

        const compositionTypeCode = composition.type?.coding?.[0].code;
        const compositionTypeDisplay = composition.type?.coding?.[0].display;
        const compositionTypeSystem = composition.type?.coding?.[0].system;

        const resumeTitle = compositionTypeCode
          ? RESUME_TITLE_BY_COMPOSITION_TYPE[compositionTypeCode] ||
            t('emr.docs.medicalResume', 'Resume Medis')
          : t('emr.docs.medicalResume', 'Resume Medis');
        // Get actual resources from references

        const resourceAllergies = allergyRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceChiefComplaints = chiefComplaintRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceProblemLists = problemListRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceDischargeDiag = dischargeDiagnosisNarrativeRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceVitalSign = vitalSignRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceConciousness = conciousnessRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceAssessment = assessmentRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceHistoryOfPresent = historyOfPresentRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceHistoryOfPastIllness = historyOfPastRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceFamilyHistory = familyHistoryRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceMedicationHistory = medicationHistoryRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceHeadToToe = headToToeRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceFunctionalStatus = functionalStatusRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceRadiologyRaw = radiologyRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        // Filter radiology results referenced by DiagnosticReport
        const radiologyResultIds = new Set<string>();
        resourceRadiologyRaw.forEach((res: any) => {
          if (res.resourceType === 'DiagnosticReport' && Array.isArray(res.result)) {
            res.result.forEach((result: any) => {
              const ref = result.reference || result;
              if (typeof ref === 'string') {
                const parts = ref.split('/');
                radiologyResultIds.add(parts.length >= 2 ? parts[1] : ref);
              }
            });
          }
        });
        const resourceRadiology = resourceRadiologyRaw.filter(
          (res: any) =>
            res.resourceType === 'DiagnosticReport' || !radiologyResultIds.has(res.id || '')
        );

        const resourceEducation = educationRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const medsOnAdmission = buildResumeMedications(
          medsOnAdmissionRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean),
          encounterResources,
          { requireAdministration: true }
        );

        const medsDischarge = buildResumeMedications(
          medsDischargeRef.map((ref) => lookupRefResource(ref, resources)).filter(Boolean),
          encounterResources,
          { requireAdministration: false }
        );

        const resourcePlanOfCare = planOfCareRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceDischargeDiet = dischargeDietRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceLeaveHospital = leaveHospitalRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceDischargeInstructions = dischargeInstructionsRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        const resourceLaboratoryRaw = laboratoryRef
          .map((ref) => lookupRefResource(ref, resources))
          .filter(Boolean);

        // Extract all result references from DiagnosticReport resources
        const resultReferenceIds = new Set<string>();
        resourceLaboratoryRaw.forEach((resource: any) => {
          if (resource.resourceType === 'DiagnosticReport' && Array.isArray(resource.result)) {
            resource.result.forEach((result: any) => {
              const ref = result.reference || result;
              if (typeof ref === 'string') {
                // Extract resource ID from reference (e.g., "Observation/123" -> "123")
                const parts = ref.split('/');
                if (parts.length >= 2) {
                  resultReferenceIds.add(parts[1]);
                } else {
                  resultReferenceIds.add(ref);
                }
              }
            });
          }
        });

        // Filter: keep only DiagnosticReport resources, or resources not referenced as results
        const resourceLaboratory = resourceLaboratoryRaw.filter((resource: any) => {
          // Always keep DiagnosticReport resources
          if (resource.resourceType === 'DiagnosticReport') {
            return true;
          }
          // Remove resources that are referenced as results in any DiagnosticReport
          return !resultReferenceIds.has(resource.id || '');
        });

        const cardId = `enc-composition-${encounterIdx}-${compositionId}`;

        if (compositionTypeCode === '11504-8') {
          return (
            <Box id={cardId} key={`surgical-card-${index}`}>
              <SurgicalNoteCard
                composition={composition}
                resources={resources}
                encounterId={encounterId}
              />
            </Box>
          );
        }

        if (compositionTypeCode === '28570-0') {
          return (
            <Box id={cardId} key={`procedure-card-${index}`}>
              <ProcedureNoteCard
                composition={composition}
                resources={resources}
                encounterId={encounterId}
              />
            </Box>
          );
        }

        if (compositionTypeCode === '84062-9') {
          return (
            <Box id={cardId} key={`anesthesia-card-${index}`}>
              <AnesthesiaCard
                composition={composition}
                resources={resources}
                encounterId={encounterId}
              />
            </Box>
          );
        }

        if (compositionTypeCode === '57057-2') {
          return (
            <Box id={cardId} key={`delivery-card-${index}`}>
              <DeliveryNoteCard
                composition={composition}
                resources={resources}
                encounterId={encounterId}
              />
            </Box>
          );
        }

        if (compositionTypeCode === '64297-5') {
          return (
            <Box id={cardId} key={`death-certificate-card-${index}`}>
              <DeathCertificateCard
                composition={composition}
                resources={resources}
                encounterId={encounterId}
              />
            </Box>
          );
        }

        return (
          <Card sx={{ mb: 2 }} key={`resume-card-${index}`} id={cardId}>
            <CardContent sx={{ position: 'relative' }}>
              {showActions && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    zIndex: 1,
                    pr: 3,
                    pt: 2,
                  }}
                >
                  <ResourceActionsMenu
                    payload={composition}
                    historyContext={{
                      encounterResources,
                      encounterId,
                    }}
                  />
                </Box>
              )}

              {/* <BaseResourceRenderer sx={{ mb: -3 }} key={compositionId} resource={composition} /> */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '2fr 2fr' },
                }}
              >
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="h4" color="primary">
                      {resumeTitle}
                    </Typography>
                    <IconButton size="small" onClick={toggleExpanded}>
                      <Icon
                        icon={expanded ? 'eva:arrow-down-fill' : 'eva:arrow-right-fill'}
                        sx={{ color: 'primary.main' }}
                      />
                    </IconButton>
                  </Box>

                  <CompositionDocTypeRow
                    display={compositionTypeDisplay}
                    code={compositionTypeCode}
                    system={compositionTypeSystem}
                  />
                </Box>

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '3fr 2fr 1fr 2fr' },
                    gap: 0,
                  }}
                >
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.docs.createdByUpper', 'DIBUAT OLEH')}
                    </Typography>
                    <Typography variant="body2">
                      {getPractitionerName(author, resources) || '-'}
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.docs.documentDateUpper', 'TANGGAL DOKUMEN')}
                    </Typography>
                    <Typography variant="body2">
                      {composition.date ? (
                        <DateTime date={composition.date} format="DD MMM YYYY HH:mm" />
                      ) : (
                        '-'
                      )}
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.docs.statusUpper', 'STATUS')}
                    </Typography>
                    <Typography variant="body2">
                      <Tag>{composition.status}</Tag>
                    </Typography>
                  </Box>
                  <DocumentTteSection
                    targetResource={composition}
                    entriesOrEnc={resources}
                    encounterId={encounterId}
                    reviewMode={showActions ? 'live' : 'version'}
                  />
                </Box>
              </Box>

              <Collapse in={expanded} unmountOnExit>
                {/* --- KELUHAN & RIWAYAT --- */}
                {/* 24. Riwayat Perjalanan Perawatan (Hospital Course) */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.hospitalCourse', 'Riwayat Perjalanan Perawatan (Hospital Course)')}
                  </Typography>
                </Box>
                {!hospitalCourseNarrativeObj ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  <CompositionSectionRenderer
                    resource={hospitalCourseNarrativeObj}
                    everything={resources}
                  />
                )}

                {/* 1. Keluhan Utama */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.chiefComplaint', 'Keluhan Utama (Chief Complaint)')}
                  </Typography>
                </Box>
                {resourceChiefComplaints.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceChiefComplaints.map((cc: any, idx: number) => (
                    <ResourceRenderer
                      key={cc.id || Math.random()}
                      everything={resources}
                      resource={cc}
                      isOdd={idx % 2 === 1}
                    />
                  ))
                )}

                {/* 2. Keluhan Penyerta */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.problemList', 'Keluhan Penyerta')}
                  </Typography>
                </Box>
                {resourceProblemLists.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceProblemLists.map((cc: any, idx: number) => (
                    <ResourceRenderer
                      key={cc.id || Math.random()}
                      everything={resources}
                      resource={cc}
                      isOdd={idx % 2 === 1}
                    />
                  ))
                )}

                {/* 3. Riwayat Penyakit Sekarang */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 3 }}>
                  <Typography color="primary" variant="h6">
                    {t(
                      'emr.docs.historyOfPresentIllness',
                      'Riwayat Penyakit Sekarang (Present Illness)'
                    )}
                  </Typography>
                </Box>
                {resourceHistoryOfPresent.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceHistoryOfPresent.map((ci: any, idx) => (
                    <ResourceRenderer
                      key={ci.id || Math.random()}
                      resource={ci}
                      isOdd={idx % 2 === 1}
                      everything={resources}
                    />
                  ))
                )}

                {/* 4. Riwayat Penyakit Terdahulu (Past Illness) */}
                {resourceHistoryOfPastIllness.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t(
                          'emr.docs.historyOfPastIllness',
                          'Riwayat Penyakit Sebelumnya (Past Illness)'
                        )}
                      </Typography>
                    </Box>
                    {resourceHistoryOfPastIllness.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* 5. Riwayat Penyakit Keluarga */}
                {resourceFamilyHistory.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.familyHistory', 'Riwayat Penyakit Keluarga')}
                      </Typography>
                    </Box>
                    {resourceFamilyHistory.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* 6. Riwayat Pengobatan */}
                {resourceMedicationHistory.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.medicationHistory', 'Riwayat Pengobatan')}
                      </Typography>
                    </Box>
                    {renderDatedResources(resourceMedicationHistory, resources)}
                  </>
                )}

                {/* 7. Alergi */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.allergies', 'Alergi')}
                  </Typography>
                </Box>
                {resourceAllergies.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceAllergies.map((cc: any, idx: number) => (
                    <ResourceRenderer
                      key={cc.id || Math.random()}
                      everything={resources}
                      resource={cc}
                      isOdd={idx % 2 === 1}
                    />
                  ))
                )}

                {/* --- PEMERIKSAAN --- */}
                {/* 8. Tanda-tanda Vital */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 3 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.vitalSignsSection', 'Tanda-tanda Vital (Vital Sign)')}
                  </Typography>
                </Box>
                {resourceVitalSign.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  renderDatedResources(resourceVitalSign, resources)
                )}

                {/* 9. Tingkat Kesadaran, Nyeri, Risiko Jatuh, dan Triase */}
                {resourceConciousness.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t(
                          'emr.docs.consciousnessPainTriage',
                          'Tingkat Kesadaran, Nyeri, Risiko Jatuh, dan Triase'
                        )}
                      </Typography>
                    </Box>
                    {resourceConciousness.map((ci: any, idx: number) => (
                      <Box key={ci.id}>
                        <ResourceRenderer
                          isOdd={idx % 2 === 1}
                          showCaptions={idx <= 0}
                          resource={ci}
                          everything={resources}
                        />
                      </Box>
                    ))}
                  </>
                )}

                {/* 10. Pemeriksaan Fisik Head to Toe */}
                {resourceHeadToToe.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.physicalExamHeadToToe', 'Pemeriksaan Fisik Head to Toe')}
                      </Typography>
                    </Box>
                    {resourceHeadToToe.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* 11. Pemeriksaan Fungsional (Status Psikologis) */}
                {resourceFunctionalStatus.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t(
                          'emr.docs.functionalStatus',
                          'Pemeriksaan Fungsional (Status Psikologis)'
                        )}
                      </Typography>
                    </Box>
                    {resourceFunctionalStatus.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* 12. Pemeriksaan Laboratorium */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 3 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.labTests', 'Pemeriksaan Laboratorium')}
                  </Typography>
                </Box>
                {resourceLaboratory.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceLaboratory.map((ci: any, idx: number) => (
                    <Box key={ci.id}>
                      <ResourceRenderer
                        isOdd={idx % 2 === 1}
                        showCaptions={idx <= 0}
                        resource={ci}
                        everything={resources}
                      />
                    </Box>
                  ))
                )}

                {/* 13. Hasil Pemeriksaan Radiologi */}
                {resourceRadiology.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.radiologyResults', 'Hasil Pemeriksaan Radiologi')}
                      </Typography>
                    </Box>
                    {resourceRadiology.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* --- DIAGNOSIS & TINDAKAN --- */}
                {/* 14. Diagnosa */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 3 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.diagnosis', 'Diagnosa')}
                  </Typography>
                </Box>
                {resourceDischargeDiag.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceDischargeDiag.map((ci: any, idx: number) => (
                    <ResourceRenderer
                      key={ci.id || Math.random()}
                      resource={ci}
                      isOdd={idx % 2 === 1}
                      everything={resources}
                    />
                  ))
                )}

                {/* 15. Assessment */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 3 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.assessment', 'Assessment')}
                  </Typography>
                </Box>
                {resourceAssessment.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceAssessment.map((cc: any, idx: number) => (
                    <ResourceRenderer
                      showCaptions={idx <= 0}
                      isOdd={idx % 2 === 1}
                      key={cc.id || Math.random()}
                      everything={resources}
                      resource={cc}
                    />
                  ))
                )}

                {/* 16. Tindakan Medis (Procedures) */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 3 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.medicalProcedures', 'Tindakan Medis (Procedures)')}
                  </Typography>
                </Box>
                {resourceProcedures.length === 0 ? (
                  <Box sx={{ px: 2, py: 2 }}>
                    <Tag
                      startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
                      color="warning"
                    >
                      {t('common.noData', 'Tidak ada data')}
                    </Tag>
                  </Box>
                ) : (
                  resourceProcedures.map((ci: any, idx: number) => (
                    <ResourceRenderer
                      key={ci.id || Math.random()}
                      resource={ci}
                      isOdd={idx % 2 === 1}
                      everything={resources}
                    />
                  ))
                )}

                {/* 17. Edukasi */}
                {resourceEducation.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.education', 'Edukasi')}
                      </Typography>
                    </Box>
                    {resourceEducation.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* --- TERAPI & PERENCANAAN --- */}
                {/* 18. Obat Saat Kunjungan */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.medsOnAdmission', 'Obat Saat Kunjungan')}
                  </Typography>
                </Box>
                {renderMedicationSection(
                  medsOnAdmission,
                  true,
                  resources,
                  t('common.noData', 'Tidak ada data')
                )}

                {/* 19. Obat Pulang */}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ px: 2, mt: 2 }}>
                  <Typography color="primary" variant="h6">
                    {t('emr.docs.medsDischarge', 'Obat Pulang')}
                  </Typography>
                </Box>
                {renderMedicationSection(
                  medsDischarge,
                  false,
                  resources,
                  t('common.noData', 'Tidak ada data')
                )}

                {/* 20. Perencanaan Perawatan (Plan of Care) */}
                {resourcePlanOfCare.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.planOfCare', 'Perencanaan Perawatan (Plan of Care)')}
                      </Typography>
                    </Box>
                    {resourcePlanOfCare.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* 21. Rekomendasi Diet */}
                {resourceDischargeDiet.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.dischargeDiet', 'Rekomendasi Diet')}
                      </Typography>
                    </Box>
                    {resourceDischargeDiet.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* --- KONDISI & RTL --- */}
                {/* 22. Kondisi Saat Meninggalkan RS */}
                {resourceLeaveHospital.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t('emr.docs.conditionAtDischarge', 'Kondisi Saat Meninggalkan RS')}
                      </Typography>
                    </Box>
                    {resourceLeaveHospital.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}

                {/* 23. Rencana Tindak Lanjut (Discharge Instructions) */}
                {resourceDischargeInstructions.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ px: 2, mt: 3 }}>
                      <Typography color="primary" variant="h6">
                        {t(
                          'emr.docs.dischargeInstructions',
                          'Rencana Tindak Lanjut (Discharge Instructions)'
                        )}
                      </Typography>
                    </Box>
                    {resourceDischargeInstructions.map((ci: any, idx) => (
                      <ResourceRenderer
                        key={ci.id || Math.random()}
                        resource={ci}
                        isOdd={idx % 2 === 1}
                        everything={resources}
                      />
                    ))}
                  </>
                )}
              </Collapse>
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
}
