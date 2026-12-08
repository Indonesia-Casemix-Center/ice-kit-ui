import type { FHIRComposition } from '~/shared/types/fhir';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Card, Divider, Collapse, IconButton, CardContent } from '@mui/material';

import { sanitizeHtml } from '~/shared/sanitize-html';
import { Tag, Icon, DateTime, neutralBg } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { ResourceRenderer } from './resource-renderer';
import { DocumentTteSection } from './document-tte-section';
import { CompositionDocTypeRow } from './composition-doc-type-row';
import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import { getCompositionTypeCoding } from '../../utils/composition-type-labels';
import {
  entriesFrom,
  lookupRefResource,
  findSectionObject,
  getPractitionerName,
  findSectionReferences,
} from '../../utils/fhir-helpers';

type SurgicalNoteCardProps = {
  composition: FHIRComposition;
  resources: any;
  encounterId: string;
  showActions?: boolean;
};

const LOINC = {
  ALLERGIES: '48765-2',
  ANESTHESIA: '59774-0',
  COMPLICATIONS: '55109-3',
  PREOP_DIAGNOSIS: '10219-4',
  SURGICAL_PROCEDURE: '10223-6',
  PROCEDURE_DESCRIPTION: '29554-3',
  ESTIMATED_BLOOD_LOSS: '59770-8',
  IMPLANTS: '59771-6',
  POSTOP_DIAGNOSIS: '10218-6',
  PLAN_OF_TREATMENT: '18776-5',
  HISTORY: '312850006',
  SURGERY_CHECKLIST: '78503-0',
  PLANNED_PROCEDURE: '59772-4',
  PROCEDURE_INDICATIONS: '59768-2',
  PROCEDURE_FINDINGS: '59776-5',
  SPECIMENS: '59773-2',
  FLUIDS: '10216-0',
  DRAINS: '11537-8',
  DISPOSITION: '59775-7',
};

const SURGICAL_SAFETY_CHECKLIST_PHASES = [
  {
    key: 'signIn',
    label: 'Sign In',
    code: 'surgical-sign-in',
    system: 'http://terminology.kemkes.go.id',
  },
  {
    key: 'timeOut',
    label: 'Time Out',
    code: '415682000',
    system: 'http://snomed.info/sct',
  },
  {
    key: 'signOut',
    label: 'Sign Out',
    code: 'surgical-sign-out',
    system: 'http://terminology.kemkes.go.id',
  },
] as const;

const ADDITIONAL_OPERATIVE_SECTIONS = [
  { key: 'plannedProcedure', label: 'Rencana Prosedur', code: LOINC.PLANNED_PROCEDURE },
  { key: 'indications', label: 'Indikasi Prosedur', code: LOINC.PROCEDURE_INDICATIONS },
  { key: 'findings', label: 'Temuan Prosedur', code: LOINC.PROCEDURE_FINDINGS },
  { key: 'specimens', label: 'Spesimen', code: LOINC.SPECIMENS },
  { key: 'fluids', label: 'Cairan', code: LOINC.FLUIDS },
  { key: 'drains', label: 'Drain', code: LOINC.DRAINS },
  { key: 'disposition', label: 'Disposisi', code: LOINC.DISPOSITION },
] as const;

type CompositionEvent = {
  code?: Array<{ coding?: Array<{ code?: string; display?: string }> }>;
  period?: { start?: string; end?: string };
};

export function SurgicalNoteCard({
  composition,
  resources,
  encounterId,
  showActions = true,
}: SurgicalNoteCardProps) {
  const t = useLabels();
  const [expanded, setExpanded] = useState(true);
  const toggleExpanded = () => setExpanded((v) => !v);

  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem,
  } = getCompositionTypeCoding(composition);

  const getSection = (code: string) => findSectionObject(composition, code, 'http://loinc.org');
  const getRefs = (code: string) => findSectionReferences(composition, code, 'http://loinc.org');
  const getResources = (code: string) =>
    getRefs(code)
      .map((ref) => lookupRefResource(ref, resources))
      .filter(Boolean);

  const sections = {
    allergies: getSection(LOINC.ALLERGIES),
    anesthesia: getSection(LOINC.ANESTHESIA),
    complications: getSection(LOINC.COMPLICATIONS),
    preopDiag: getSection(LOINC.PREOP_DIAGNOSIS),
    surgicalProcedure: getSection(LOINC.SURGICAL_PROCEDURE) || getSection('47519-4'),
    procedureDesc: getSection(LOINC.PROCEDURE_DESCRIPTION),
    bloodLoss: getSection(LOINC.ESTIMATED_BLOOD_LOSS),
    implants: getSection(LOINC.IMPLANTS),
    postopDiag: getSection(LOINC.POSTOP_DIAGNOSIS) || getSection('59769-0'),
    plan: getSection(LOINC.PLAN_OF_TREATMENT),
    history:
      getSection(LOINC.HISTORY) ||
      getSection('10164-2') ||
      findSectionObject(composition, LOINC.HISTORY, 'http://snomed.info/sct'),
    chiefComplaint: getSection('10154-3'),
    assessment: getSection('51848-0') || getSection('51847-2'),
  };

  const resourceMaps = {
    allergies: getResources(LOINC.ALLERGIES),
    preopDiag: getResources(LOINC.PREOP_DIAGNOSIS),
    postopDiag: [...getResources(LOINC.POSTOP_DIAGNOSIS), ...getResources('59769-0')],
    complications: getResources(LOINC.COMPLICATIONS),
    history: [...getResources(LOINC.HISTORY), ...getResources('10164-2')],
    chiefComplaint: getResources('10154-3'),
    assessment: [...getResources('51848-0'), ...getResources('51847-2')],
  };

  const surgeryChecklistSection = getSection(LOINC.SURGERY_CHECKLIST);
  const surgicalSafetyPhases = SURGICAL_SAFETY_CHECKLIST_PHASES.map((phase) => {
    const section = findSectionObject(composition, phase.code, phase.system);
    const observations = findSectionReferences(composition, phase.code, phase.system)
      .map((ref) => lookupRefResource(ref, resources))
      .filter(Boolean);
    return { ...phase, section, observations };
  });
  const showSurgicalSafetyChecklist =
    Boolean(surgeryChecklistSection) ||
    surgicalSafetyPhases.some((phase) => phase.section || phase.observations.length > 0);

  const additionalSections = ADDITIONAL_OPERATIVE_SECTIONS.map(({ key, label, code }) => ({
    label: t(`emr.surgical.${key}`, label),
    section: getSection(code),
    entries: getResources(code),
  })).filter((item) => item.section?.text?.div || item.entries.length > 0);

  const operationEvents = (
    Array.isArray(composition.event) ? composition.event : []
  ) as CompositionEvent[];
  const visibleEvents = operationEvents.filter(
    (event) => event.code?.[0]?.coding?.[0]?.display || event.period?.start
  );

  return (
    <Card sx={{ mb: 2 }}>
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
                encounterId,
                encounterResources: entriesFrom(resources),
              }}
            />
          </Box>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '2fr 2fr' },
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant="h4" color="primary">
                {t('emr.notes.surgicalNoteTitle', 'Laporan Operasi')}
              </Typography>
              <IconButton size="small" onClick={toggleExpanded}>
                <Icon
                  icon={expanded ? 'eva:arrow-down-fill' : 'eva:arrow-right-fill'}
                  sx={{ color: 'primary.main' }}
                />
              </IconButton>
            </Box>

            <CompositionDocTypeRow
              display={compositionTypeDisplay ?? 'Surgical note'}
              code={compositionTypeCode ?? '11504-8'}
              system={compositionTypeSystem}
            />

            {composition.title &&
              composition.title.toLowerCase() !== 'laporan operasi' &&
              composition.title.toLowerCase() !== 'laporan tindakan' && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mb: 1, fontWeight: 500 }}
                >
                  {composition.title}
                </Typography>
              )}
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
                {t('emr.notes.createdBy', 'DIBUAT OLEH')}
              </Typography>
              <Typography variant="body2">
                {getPractitionerName(author, resources) || '-'}
              </Typography>
            </Box>

            <Box sx={{ mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {t('emr.notes.operationDate', 'TANGGAL OPERASI')}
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
                {t('emr.notes.status', 'STATUS')}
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

        <Collapse in={expanded}>
          <Divider sx={{ my: 1, borderStyle: 'dashed' }} />

          {visibleEvents.length > 0 && (
            <Box sx={{ mb: 1.5 }}>
              <Typography
                variant="caption"
                color="primary"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  mb: 0.5,
                  display: 'block',
                }}
              >
                {t('emr.surgical.operation', 'Tindakan Operasi')}
              </Typography>
              {visibleEvents.map((event, index) => {
                const coding = event.code?.[0]?.coding?.[0];
                return (
                  <Typography
                    key={index}
                    variant="body2"
                    sx={{ fontSize: '0.8rem', fontWeight: 500 }}
                  >
                    {coding?.display ?? coding?.code}
                    {coding?.display && coding?.code ? ` (${coding.code})` : null}
                    {event.period?.start && (
                      <>
                        {' · '}
                        <DateTime date={event.period.start} format="DD MMM YYYY HH:mm" />
                      </>
                    )}
                    {event.period?.end && (
                      <>
                        {' – '}
                        <DateTime date={event.period.end} format="DD MMM YYYY HH:mm" />
                      </>
                    )}
                  </Typography>
                );
              })}
            </Box>
          )}

          {showSurgicalSafetyChecklist && (
            <Box sx={{ mb: 2 }}>
              <Typography
                variant="caption"
                color="primary"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  mb: 1,
                  display: 'block',
                }}
              >
                {surgeryChecklistSection?.title ??
                  t('emr.surgical.checklist', 'Surgical Safety Checklist')}
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
                  gap: 1,
                }}
              >
                {surgicalSafetyPhases.map((phase) => (
                  <Box
                    key={phase.label}
                    sx={{
                      p: 1.25,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      bgcolor: 'background.neutral',
                      minWidth: 0,
                      overflowWrap: 'anywhere',
                      wordBreak: 'break-word',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}
                    >
                      {phase.section?.title ?? t(`emr.surgical.${phase.key}`, phase.label)}
                    </Typography>
                    {phase.observations.length > 0 ? (
                      <Box sx={{ mt: 0.75, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                        {phase.observations.map((observation, index) => {
                          const performerRef = Array.isArray(observation.performer)
                            ? observation.performer[0]
                            : undefined;
                          const performerName = getPractitionerName(performerRef, resources) || '-';
                          const performed = observation.valueBoolean === true;

                          return (
                            <Box key={index}>
                              {performed ? (
                                <>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ fontSize: '0.6rem', display: 'block' }}
                                  >
                                    {t('emr.surgical.performer', 'PELAKSANA')}
                                  </Typography>
                                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                                    {performerName}
                                  </Typography>
                                  {observation.effectiveDateTime ? (
                                    <>
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ fontSize: '0.6rem', display: 'block', mt: 0.5 }}
                                      >
                                        {t('emr.surgical.time', 'WAKTU')}
                                      </Typography>
                                      <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                                        <DateTime
                                          date={observation.effectiveDateTime}
                                          format="DD MMM YYYY HH:mm"
                                        />
                                      </Typography>
                                    </>
                                  ) : null}
                                </>
                              ) : (
                                <Typography variant="caption" sx={{ fontSize: '0.8rem' }}>
                                  {t('emr.surgical.notPerformed', 'Tidak dilakukan')}
                                </Typography>
                              )}
                            </Box>
                          );
                        })}
                      </Box>
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{
                          mt: 0.75,
                          fontSize: '0.8rem',
                          '& *': { maxWidth: '100%' },
                        }}
                      >
                        {phase.section?.text?.div ? (
                          <div dangerouslySetInnerHTML={{ __html: phase.section.text.div }} />
                        ) : (
                          '-'
                        )}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {/* Chief Complaint / Keluhan Utama */}
          {(resourceMaps.chiefComplaint.length > 0 || sections.chiefComplaint) && (
            <Box sx={{ mb: 1.5 }}>
              <Typography
                variant="caption"
                color="primary"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  mb: 0.5,
                  display: 'block',
                }}
              >
                {t('emr.notes.chiefComplaint', 'Keluhan Utama')}
              </Typography>
              {resourceMaps.chiefComplaint.length > 0 ? (
                resourceMaps.chiefComplaint.map((r, i) => (
                  <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                ))
              ) : (
                <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {sections.chiefComplaint?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(sections.chiefComplaint.text.div),
                        }}
                      />
                    ) : (
                      '-'
                    )}
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* Clinical History / History of Disorder */}
          {(resourceMaps.history.length > 0 || sections.history) && (
            <Box sx={{ mb: 1.5 }}>
              <Typography
                variant="caption"
                color="primary"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  mb: 0.5,
                  display: 'block',
                }}
              >
                {t('emr.notes.clinicalHistory', 'Riwayat Perjalanan Penyakit')}
              </Typography>
              {resourceMaps.history.length > 0 ? (
                resourceMaps.history.map((r, i) => (
                  <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                ))
              ) : (
                <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {sections.history?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(sections.history.text.div),
                        }}
                      />
                    ) : (
                      '-'
                    )}
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* Diagnosis & Findings */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box
              sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1 }}
            >
              <Box>
                <Typography
                  variant="caption"
                  color="primary"
                  sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}
                >
                  {t('emr.notes.preopDiagnosis', 'Diagnosa Pre-Operatif')}
                </Typography>
                <Box
                  sx={{
                    mt: 0.5,
                    p: 1,
                    borderLeft: '2px solid',
                    borderColor: 'divider',
                    bgcolor: 'action.hover',
                  }}
                >
                  {resourceMaps.preopDiag.length > 0 ? (
                    resourceMaps.preopDiag.map((r, i) => (
                      <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                    ))
                  ) : (
                    <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                      {sections.preopDiag?.text?.div ? (
                        <div
                          dangerouslySetInnerHTML={{
                            __html: sanitizeHtml(sections.preopDiag.text.div),
                          }}
                        />
                      ) : (
                        '-'
                      )}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box>
                <Typography
                  variant="caption"
                  color="primary"
                  sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}
                >
                  {t('emr.notes.postopDiagnosisSurgical', 'Diagnosa Post-Operatif')}
                </Typography>
                <Box
                  sx={{
                    mt: 0.5,
                    p: 1,
                    borderLeft: '2px solid',
                    borderColor: 'divider',
                    bgcolor: 'action.hover',
                  }}
                >
                  {resourceMaps.postopDiag.length > 0 ? (
                    resourceMaps.postopDiag.map((r, i) => (
                      <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                    ))
                  ) : (
                    <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                      {sections.postopDiag?.text?.div ? (
                        <div
                          dangerouslySetInnerHTML={{
                            __html: sanitizeHtml(sections.postopDiag.text.div),
                          }}
                        />
                      ) : (
                        '-'
                      )}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>

            {/* Procedure Summary */}
            <Box sx={{ p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  color: 'text.secondary',
                }}
              >
                {t('emr.notes.procedureAndTechnical', 'Prosedur & Teknis')}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600, fontSize: '0.85rem' }}>
                {sections.surgicalProcedure?.text?.div ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(sections.surgicalProcedure.text.div),
                    }}
                  />
                ) : (
                  '-'
                )}
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 1,
                  mt: 1,
                  pt: 1,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.6rem' }}>
                    {t('emr.notes.anesthesiaUpper', 'ANESTESI')}
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ fontWeight: 600 }}>
                    {sections.anesthesia?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(sections.anesthesia.text.div),
                        }}
                      />
                    ) : (
                      '-'
                    )}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.6rem' }}>
                    {t('emr.notes.eblUpper', 'EBL')}
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ fontWeight: 600 }}>
                    {sections.bloodLoss?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(sections.bloodLoss.text.div),
                        }}
                      />
                    ) : (
                      '-'
                    )}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.6rem' }}>
                    {t('emr.notes.implantUpper', 'IMPLAN')}
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ fontWeight: 600 }}>
                    {sections.implants?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(sections.implants.text.div),
                        }}
                      />
                    ) : (
                      '-'
                    )}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {additionalSections.length > 0 && (
              <Box
                sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1 }}
              >
                {additionalSections.map(({ label, section, entries }) => (
                  <Box
                    key={label}
                    sx={{
                      p: 1,
                      bgcolor: 'action.hover',
                      borderLeft: '2px solid',
                      borderColor: 'divider',
                      borderRadius: 0.5,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        fontSize: '0.6rem',
                        color: 'text.secondary',
                      }}
                    >
                      {label}
                    </Typography>
                    {section?.text?.div && (
                      <Typography
                        variant="caption"
                        display="block"
                        sx={{ mt: 0.25, fontWeight: 500, color: 'text.primary' }}
                      >
                        <div dangerouslySetInnerHTML={{ __html: section.text.div }} />
                      </Typography>
                    )}
                    {entries.map((r, i) => (
                      <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                    ))}
                  </Box>
                ))}
              </Box>
            )}

            {/* Detailed Procedure */}
            <Box>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  color: 'text.secondary',
                }}
              >
                {t('emr.notes.operationDetailReport', 'Laporan Detail Operasi')}
              </Typography>
              <Box
                sx={{
                  mt: 0.5,
                  p: 1.5,
                  bgcolor: neutralBg,
                  borderRadius: 1,
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  '& ol, & ul': { pl: 2, my: 0.5 },
                  '& li': { mb: 0.25 },
                }}
              >
                {sections.procedureDesc?.text?.div ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(sections.procedureDesc.text.div),
                    }}
                  />
                ) : (
                  <Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>
                    {t('emr.notes.noDetailedDescription', 'Tidak ada deskripsi detail')}
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Complications & Allergies */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              <Box
                sx={{
                  p: 1,
                  bgcolor: 'action.hover',
                  borderLeft: '2px solid',
                  borderColor: 'divider',
                  borderRadius: 0.5,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    fontSize: '0.6rem',
                    color: 'text.secondary',
                  }}
                >
                  {t('emr.notes.complications', 'Komplikasi')}
                </Typography>
                <Typography
                  variant="caption"
                  display="block"
                  sx={{ mt: 0.25, fontWeight: 500, color: 'text.primary' }}
                >
                  {sections.complications?.text?.div ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(sections.complications.text.div),
                      }}
                    />
                  ) : (
                    t('emr.notes.none', 'Nihil')
                  )}
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1,
                  bgcolor: 'action.hover',
                  borderLeft: '2px solid',
                  borderColor: 'divider',
                  borderRadius: 0.5,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    fontSize: '0.6rem',
                    color: 'text.secondary',
                  }}
                >
                  {t('emr.notes.allergies', 'Alergi')}
                </Typography>
                <Typography
                  variant="caption"
                  display="block"
                  sx={{ mt: 0.25, fontWeight: 500, color: 'text.primary' }}
                >
                  {resourceMaps.allergies.length > 0
                    ? resourceMaps.allergies
                        .map((r) => r.code?.text || r.code?.coding?.[0]?.display)
                        .join(', ')
                    : t('common.noData', 'Tidak ada data')}
                </Typography>
              </Box>
            </Box>

            {/* Assessment / Evaluasi */}
            {(resourceMaps.assessment.length > 0 || sections.assessment) && (
              <Box sx={{ p: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography
                  variant="caption"
                  color="primary"
                  sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}
                >
                  {t('emr.notes.evaluationAssessment', 'Evaluasi / Assessment')}
                </Typography>
                {resourceMaps.assessment.length > 0 ? (
                  resourceMaps.assessment.map((r, i) => (
                    <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                  ))
                ) : (
                  <Typography variant="body2" sx={{ mt: 0.5, fontSize: '0.8rem', fontWeight: 500 }}>
                    {sections.assessment?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(sections.assessment.text.div),
                        }}
                      />
                    ) : (
                      '-'
                    )}
                  </Typography>
                )}
              </Box>
            )}

            {/* Plan */}
            <Box sx={{ p: 1, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography
                variant="caption"
                color="primary"
                sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}
              >
                {t('emr.notes.followUpPlan', 'Rencana Tindak Lanjut')}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontSize: '0.8rem', fontWeight: 500 }}>
                {sections.plan?.text?.div ? (
                  <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(sections.plan.text.div) }} />
                ) : (
                  '-'
                )}
              </Typography>
            </Box>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
