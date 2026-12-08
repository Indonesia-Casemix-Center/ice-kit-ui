import type { FHIRComposition } from '~/shared/types/fhir';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Card, Divider, Collapse, IconButton, CardContent } from '@mui/material';

import { Tag, Icon, DateTime } from '~/ui';
import { sanitizeHtml } from '~/shared/sanitize-html';
import { useLabels } from '~/provider/ice-kit-provider';

import { ResourceRenderer } from './resource-renderer';
import { DocumentTteSection } from './document-tte-section';
import { CompositionDocTypeRow } from './composition-doc-type-row';
import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import { getCompositionTypeCoding } from '../../utils/composition-type-labels';
import { entriesFrom, lookupRefResource, getPractitionerName } from '../../utils/fhir-helpers';

type AnesthesiaCardProps = {
  composition: FHIRComposition;
  resources: any;
  encounterId: string;
  showActions?: boolean;
};

export function AnesthesiaCard({
  composition,
  resources,
  encounterId,
  showActions = true,
}: AnesthesiaCardProps) {
  const t = useLabels();
  const [expanded, setExpanded] = useState(true);
  const toggleExpanded = () => setExpanded((v) => !v);

  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem,
  } = getCompositionTypeCoding(composition);

  const getSection = (titlePattern: string) =>
    composition.section?.find((s: any) =>
      s.title?.toLowerCase().includes(titlePattern.toLowerCase())
    );

  const getSectionResources = (section: any) => {
    if (!section || !Array.isArray(section.entry)) return [];
    return section.entry
      .map((entry: any) => lookupRefResource(entry.reference || entry, resources))
      .filter(Boolean);
  };

  // Extract explicit sections
  const preAnesthesiaSec = getSection('Pre-Anesthesia');
  const anesthesiaProcSec = getSection('Anesthesia Procedure');
  const medicationsSec = getSection('Medications') || getSection('Obat');
  const postAnesthesiaSec = getSection('Post-Anesthesia') || getSection('Pasca-Anestesi');

  // Dynamic extraction of monitoring sections (e.g., "Monitoring TTV 10.00", "Monitoring TTV 10.10")
  const monitoringSections =
    composition.section?.filter(
      (s: any) =>
        s.title?.toLowerCase().includes('monitoring ttv') ||
        s.title?.toLowerCase().includes('pemantauan ttv')
    ) || [];

  const preAnesthesiaResources = getSectionResources(preAnesthesiaSec);
  const anesthesiaProcResources = getSectionResources(anesthesiaProcSec);
  const medicationsResources = getSectionResources(medicationsSec);
  const postAnesthesiaResources = getSectionResources(postAnesthesiaSec);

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
                {t('emr.notes.anesthesiaReportTitle', 'Laporan Anestesi')}
              </Typography>
              <IconButton size="small" onClick={toggleExpanded}>
                <Icon
                  icon={expanded ? 'eva:arrow-down-fill' : 'eva:arrow-right-fill'}
                  sx={{ color: 'primary.main' }}
                />
              </IconButton>
            </Box>

            <CompositionDocTypeRow
              display={compositionTypeDisplay ?? 'Anesthesiology procedure note'}
              code={compositionTypeCode ?? '84062-9'}
              system={compositionTypeSystem}
            />

            {composition.title && composition.title.toLowerCase() !== 'laporan anestesi' && (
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
                {t('emr.notes.docDate', 'TANGGAL DOKUMEN')}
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

          {/* Evaluasi Pra-Anestesi */}
          {(preAnesthesiaResources.length > 0 || preAnesthesiaSec) && (
            <Box sx={{ mb: 2 }}>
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
                {t(
                  'emr.notes.preAnesthesiaEvaluation',
                  'Evaluasi Pra-Anestesi (Pre-Anesthesia Evaluation)'
                )}
              </Typography>
              {preAnesthesiaResources.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {preAnesthesiaResources.map((res: any, idx: number) => (
                    <ResourceRenderer key={idx} resource={res} everything={resources} asResult />
                  ))}
                </Box>
              ) : (
                <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {preAnesthesiaSec?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(preAnesthesiaSec.text.div),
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

          {/* Prosedur Anestesi */}
          {(anesthesiaProcResources.length > 0 || anesthesiaProcSec) && (
            <Box sx={{ mb: 2 }}>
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
                {t('emr.notes.anesthesiaProcedure', 'Prosedur Anestesi (Anesthesia Procedure)')}
              </Typography>
              {anesthesiaProcResources.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {anesthesiaProcResources.map((res: any, idx: number) => (
                    <ResourceRenderer key={idx} resource={res} everything={resources} asResult />
                  ))}
                </Box>
              ) : (
                <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {anesthesiaProcSec?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(anesthesiaProcSec.text.div),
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

          {/* Pemberian Obat */}
          {(medicationsResources.length > 0 || medicationsSec) && (
            <Box sx={{ mb: 2 }}>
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
                {t('emr.notes.medications', 'Pemberian Obat (Medications)')}
              </Typography>
              {medicationsResources.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {medicationsResources.map((res: any, idx: number) => (
                    <ResourceRenderer key={idx} resource={res} everything={resources} asResult />
                  ))}
                </Box>
              ) : (
                <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {medicationsSec?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(medicationsSec.text.div) }}
                      />
                    ) : (
                      '-'
                    )}
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* Pemantauan Selama Anestesi */}
          {monitoringSections.length > 0 && (
            <Box sx={{ mb: 2 }}>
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
                {t('emr.notes.monitoringVitals', 'Pemantauan Selama Anestesi (Monitoring TTV)')}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {monitoringSections.map((sec: any, idx: number) => {
                  const entries = getSectionResources(sec);
                  return (
                    <Box
                      key={idx}
                      sx={{
                        p: 1.25,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 0.5,
                        bgcolor: 'action.hover',
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 600, fontSize: '0.8rem', mb: 1, color: 'text.primary' }}
                      >
                        {sec.title}
                      </Typography>
                      {entries.length > 0 ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          {entries.map((res: any, entryIdx: number) => (
                            <ResourceRenderer
                              key={entryIdx}
                              resource={res}
                              everything={resources}
                              asResult
                            />
                          ))}
                        </Box>
                      ) : (
                        <Typography
                          variant="body2"
                          sx={{ fontSize: '0.8rem', fontStyle: 'italic' }}
                        >
                          {t('emr.notes.noMonitoringData', 'Tidak ada data pemantauan')}
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}

          {/* Pasca-Anestesi */}
          {(postAnesthesiaResources.length > 0 || postAnesthesiaSec) && (
            <Box sx={{ mb: 0.5 }}>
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
                {t('emr.notes.postAnesthesia', 'Pasca-Anestesi (Post-Anesthesia)')}
              </Typography>
              {postAnesthesiaResources.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {postAnesthesiaResources.map((res: any, idx: number) => (
                    <ResourceRenderer key={idx} resource={res} everything={resources} asResult />
                  ))}
                </Box>
              ) : (
                <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {postAnesthesiaSec?.text?.div ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizeHtml(postAnesthesiaSec.text.div),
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
        </Collapse>
      </CardContent>
    </Card>
  );
}
