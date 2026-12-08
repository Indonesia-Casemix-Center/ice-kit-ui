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

type ProcedureNoteCardProps = {
  composition: FHIRComposition;
  resources: any;
  encounterId: string;
  showActions?: boolean;
};

const LOINC = {
  ALLERGIES: '48765-2',
  ANESTHESIA: '59774-0',
  ASSESSMENT: '51848-0',
  ASSESSMENT_AND_PLAN: '51847-2',
  PROCEDURE_DESCRIPTION: '29554-3',
  POSTPROCEDURE_DIAGNOSIS: '59769-0',
  CHIEF_COMPLAINT: '10154-3',
  COMPLICATIONS: '55109-3',
  FAMILY_HISTORY: '10157-6',
  HISTORY: '10164-2',
  PLAN_OF_TREATMENT: '18776-5',
  PROCEDURES: '47519-4',
  REASON_FOR_VISIT: '29299-5',
};

export function ProcedureNoteCard({
  composition,
  resources,
  encounterId,
  showActions = true,
}: ProcedureNoteCardProps) {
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
    assessment: getSection(LOINC.ASSESSMENT) || getSection(LOINC.ASSESSMENT_AND_PLAN),
    procedureDesc: getSection(LOINC.PROCEDURE_DESCRIPTION),
    postopDiag: getSection(LOINC.POSTPROCEDURE_DIAGNOSIS),
    chiefComplaint: getSection(LOINC.CHIEF_COMPLAINT),
    complications: getSection(LOINC.COMPLICATIONS),
    familyHistory: getSection(LOINC.FAMILY_HISTORY),
    history: getSection(LOINC.HISTORY),
    plan: getSection(LOINC.PLAN_OF_TREATMENT),
    procedures: getSection(LOINC.PROCEDURES),
    reasonForVisit: getSection(LOINC.REASON_FOR_VISIT),
  };

  const assessmentRefs = [
    ...findSectionReferences(composition, LOINC.ASSESSMENT, 'http://loinc.org'),
    ...findSectionReferences(composition, LOINC.ASSESSMENT_AND_PLAN, 'http://loinc.org'),
  ];

  const resourceMaps = {
    allergies: getResources(LOINC.ALLERGIES),
    postopDiag: getResources(LOINC.POSTPROCEDURE_DIAGNOSIS),
    complications: getResources(LOINC.COMPLICATIONS),
    history: getResources(LOINC.HISTORY),
    procedures: getResources(LOINC.PROCEDURES),
    chiefComplaint: getResources(LOINC.CHIEF_COMPLAINT),
    assessment: assessmentRefs.map((ref) => lookupRefResource(ref, resources)).filter(Boolean),
  };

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
                {t('emr.notes.procedureNoteTitle', 'Laporan Tindakan')}
              </Typography>
              <IconButton size="small" onClick={toggleExpanded}>
                <Icon
                  icon={expanded ? 'eva:arrow-down-fill' : 'eva:arrow-right-fill'}
                  sx={{ color: 'primary.main' }}
                />
              </IconButton>
            </Box>

            <CompositionDocTypeRow
              display={compositionTypeDisplay ?? 'Procedure note'}
              code={compositionTypeCode ?? '28570-0'}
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
                {t('emr.notes.procedureDate', 'TANGGAL TINDAKAN')}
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
          <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />

          {/* Alasan Kunjungan */}
          {sections.reasonForVisit && (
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
                {t('emr.notes.reasonForVisit', 'Alasan Kunjungan')}
              </Typography>
              <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                  {sections.reasonForVisit.text?.div ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(sections.reasonForVisit.text.div),
                      }}
                    />
                  ) : (
                    '-'
                  )}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Keluhan Utama */}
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

          {/* Riwayat Penyakit Sekarang */}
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
                {t('emr.notes.historyOfPresentIllness', 'Riwayat Penyakit Sekarang')}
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

          {/* Diagnosis Pascabedah / Tindakan */}
          {(resourceMaps.postopDiag.length > 0 || sections.postopDiag) && (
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
                {t('emr.notes.postopDiagnosis', 'Diagnosis Pascabedah / Tindakan')}
              </Typography>
              <Box
                sx={{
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
          )}

          {/* Tindakan yang Dilakukan */}
          {(resourceMaps.procedures.length > 0 || sections.procedures) && (
            <Box
              sx={{ mb: 1.5, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  color: 'text.secondary',
                  display: 'block',
                  mb: 0.5,
                }}
              >
                {t('emr.notes.performedProcedures', 'Tindakan yang Dilakukan')}
              </Typography>
              {resourceMaps.procedures.length > 0 ? (
                resourceMaps.procedures.map((r, i) => (
                  <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                ))
              ) : (
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                  {sections.procedures?.text?.div ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(sections.procedures.text.div),
                      }}
                    />
                  ) : (
                    '-'
                  )}
                </Typography>
              )}
            </Box>
          )}

          {/* Laporan Detail Tindakan */}
          {sections.procedureDesc && (
            <Box sx={{ mb: 1.5 }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  color: 'text.secondary',
                  display: 'block',
                  mb: 0.5,
                }}
              >
                {t('emr.notes.procedureDetailReport', 'Laporan Detail Tindakan')}
              </Typography>
              <Box
                sx={{
                  p: 1.5,
                  bgcolor: neutralBg,
                  borderRadius: 1,
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  '& ol, & ul': { pl: 2, my: 0.5 },
                  '& li': { mb: 0.25 },
                  '& p': { my: 0.5 },
                }}
              >
                {sections.procedureDesc.text?.div ? (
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
          )}

          {/* Anestesi, Komplikasi & Alergi */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
              gap: 1,
              mb: 1.5,
            }}
          >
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
                {t('emr.notes.anesthesia', 'Anestesi')}
              </Typography>
              <Typography
                variant="caption"
                display="block"
                sx={{ mt: 0.25, fontWeight: 500, color: 'text.primary' }}
              >
                {sections.anesthesia?.text?.div ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(
                        sections.anesthesia.text.div.replace(/<[^>]*>/g, '').trim()
                      ),
                    }}
                  />
                ) : (
                  '-'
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
                {t('emr.notes.complications', 'Komplikasi')}
              </Typography>
              <Typography
                variant="caption"
                display="block"
                sx={{ mt: 0.25, fontWeight: 500, color: 'text.primary' }}
              >
                {sections.complications?.text?.div ? (
                  <span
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
            <Box sx={{ p: 1, borderTop: '1px solid', borderColor: 'divider', mb: 1.5 }}>
              <Typography
                variant="caption"
                color="primary"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  display: 'block',
                  mb: 0.5,
                }}
              >
                {t('emr.notes.evaluationAssessment', 'Evaluasi / Assessment')}
              </Typography>
              {resourceMaps.assessment.length > 0 ? (
                resourceMaps.assessment.map((r, i) => (
                  <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                ))
              ) : (
                <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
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

          {/* Rencana Tindak Lanjut */}
          {sections.plan && (
            <Box sx={{ p: 1, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography
                variant="caption"
                color="primary"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.65rem',
                  display: 'block',
                  mb: 0.5,
                }}
              >
                {t('emr.notes.followUpPlan', 'Rencana Tindak Lanjut')}
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
                {sections.plan.text?.div ? (
                  <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(sections.plan.text.div) }} />
                ) : (
                  '-'
                )}
              </Typography>
            </Box>
          )}
        </Collapse>
      </CardContent>
    </Card>
  );
}
