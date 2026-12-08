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

type DeliveryNoteCardProps = {
  composition: FHIRComposition;
  resources: any;
  encounterId: string;
  showActions?: boolean;
};

export function DeliveryNoteCard({
  composition,
  resources,
  encounterId,
  showActions = true,
}: DeliveryNoteCardProps) {
  const t = useLabels();
  const [expanded, setExpanded] = useState(true);
  const toggleExpanded = () => setExpanded((v) => !v);

  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem,
  } = getCompositionTypeCoding(composition);

  const getSectionByTitle = (title: string) =>
    composition.section?.find((s: any) => s.title?.toLowerCase() === title.toLowerCase());

  const getResourcesForSection = (title: string) => {
    const sec = getSectionByTitle(title);
    if (!sec || !Array.isArray(sec.entry)) return [];
    return sec.entry
      .map((entry: any) => lookupRefResource(entry.reference, resources))
      .filter(Boolean);
  };

  const sections = {
    ringkasan: getSectionByTitle('Ringkasan Persalinan'),
    pelayanan: getSectionByTitle('Pelayanan Persalinan'),
    diagnosis: getSectionByTitle('Diagnosis'),
    tindakan: getSectionByTitle('Tindakan Persalinan'),
  };

  const resourceMaps = {
    pelayanan: getResourcesForSection('Pelayanan Persalinan'),
    diagnosis: getResourcesForSection('Diagnosis'),
    tindakan: getResourcesForSection('Tindakan Persalinan'),
  };

  const getResourcesForSectionObj = (sec: any) => {
    if (!sec || !Array.isArray(sec.entry)) return [];
    return sec.entry
      .map((entry: any) => lookupRefResource(entry.reference, resources))
      .filter(Boolean);
  };

  const babySections =
    composition.section?.filter((s: any) =>
      s.title?.toLowerCase().startsWith('data bayi baru lahir')
    ) || [];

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
                {t('emr.notes.deliveryReportTitle', 'Laporan Persalinan')}
              </Typography>
              <IconButton size="small" onClick={toggleExpanded}>
                <Icon
                  icon={expanded ? 'eva:arrow-down-fill' : 'eva:arrow-right-fill'}
                  sx={{ color: 'primary.main' }}
                />
              </IconButton>
            </Box>

            <CompositionDocTypeRow
              display={compositionTypeDisplay ?? 'Labor and delivery summary note'}
              code={compositionTypeCode ?? '57057-2'}
              system={compositionTypeSystem}
            />

            {composition.title && composition.title.toLowerCase() !== 'laporan persalinan' && (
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

          {/* Ringkasan Persalinan */}
          {sections.ringkasan?.text?.div && (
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
                {t('emr.notes.deliverySummary', 'Ringkasan Persalinan')}
              </Typography>
              <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 0.5 }}>
                <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                  <div
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(sections.ringkasan.text.div) }}
                  />
                </Typography>
              </Box>
            </Box>
          )}

          {/* Pelayanan Persalinan (Observations) */}
          {resourceMaps.pelayanan.length > 0 && (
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
                {t('emr.notes.deliveryCare', 'Pelayanan Persalinan')}
              </Typography>
              <Box
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  overflow: 'hidden',
                }}
              >
                {resourceMaps.pelayanan.map((r, i) => (
                  <ResourceRenderer
                    key={i}
                    resource={r}
                    everything={resources}
                    isOdd={i % 2 === 1}
                    asResult
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Diagnosis & Komplikasi */}
          {resourceMaps.diagnosis.length > 0 && (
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
                {t('emr.notes.diagnosisAndComplications', 'Diagnosis & Komplikasi')}
              </Typography>
              <Box
                sx={{
                  p: 1.5,
                  borderLeft: '3px solid',
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover',
                  borderRadius: 0.5,
                }}
              >
                {resourceMaps.diagnosis.map((r, i) => (
                  <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                ))}
              </Box>
            </Box>
          )}

          {/* Tindakan Persalinan */}
          {resourceMaps.tindakan.length > 0 && (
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
                {t('emr.notes.deliveryProcedure', 'Tindakan Persalinan')}
              </Typography>
              <Box sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                {resourceMaps.tindakan.map((r, i) => (
                  <ResourceRenderer key={i} resource={r} everything={resources} asResult />
                ))}
              </Box>
            </Box>
          )}

          {/* Data Bayi Baru Lahir */}
          {babySections.map((sec: any, index: number) => {
            const babyResources = getResourcesForSectionObj(sec);
            if (babyResources.length === 0) return null;
            return (
              <Box key={index} sx={{ mb: 2 }}>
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
                  {sec.title || t('emr.notes.newbornData', 'Data Bayi Baru Lahir')}
                </Typography>
                <Box
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  {babyResources.map((r: any, i: number) => (
                    <ResourceRenderer
                      key={i}
                      resource={r}
                      everything={resources}
                      isOdd={i % 2 === 1}
                      asResult
                    />
                  ))}
                </Box>
              </Box>
            );
          })}
        </Collapse>
      </CardContent>
    </Card>
  );
}
