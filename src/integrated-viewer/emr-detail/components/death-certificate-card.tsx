import type { FHIRComposition } from '~/shared/types/fhir';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Card, Divider, Collapse, IconButton, CardContent } from '@mui/material';

import { useLabels } from '~/provider/ice-kit-provider';
import { Tag, Icon, DateTime, iceShadow, neutralBg } from '~/ui';
import {
  entriesFrom,
  lookupRefResource,
  getObservationValue,
  getPractitionerName,
} from '~/integrated-viewer/utils/fhir-helpers';

import { DocumentTteSection } from './document-tte-section';
import { CompositionDocTypeRow } from './composition-doc-type-row';
import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import { getCompositionTypeCoding } from '../../utils/composition-type-labels';

type DeathCertificateCardProps = {
  composition: FHIRComposition;
  resources: any;
  encounterId: string;
  showActions?: boolean;
};

export function DeathCertificateCard({
  composition,
  resources,
  encounterId,
  showActions = true,
}: DeathCertificateCardProps) {
  const t = useLabels();
  const [expanded, setExpanded] = useState(true);
  const toggleExpanded = () => setExpanded((v) => !v);

  const author = composition.author?.[0];
  const {
    code: compositionTypeCode,
    display: compositionTypeDisplay,
    system: compositionTypeSystem,
  } = getCompositionTypeCoding(composition);
  const subject = composition.subject;
  const attester = composition.attester?.[0];

  // Resolve a reference from contained or bundle resources
  const resolveResource = (refStr: string) => {
    if (!refStr) return null;
    if (refStr.startsWith('#')) {
      const id = refStr.substring(1);
      return composition.contained?.find((r: any) => r.id === id);
    }
    return lookupRefResource(refStr, resources);
  };

  // Helper to format Location address
  const formatLocation = (loc: any) => {
    if (!loc) return '-';
    const name = loc.name || '';
    const address = loc.address;
    if (!address) return name;

    const lines = Array.isArray(address.line) ? address.line.join(', ') : address.line || '';
    const parts = [lines, address.city, address.postalCode, address.country].filter(Boolean);

    return `${name} (${parts.join(', ')})`;
  };

  return (
    <Card sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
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
            mb: 1,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant="h4" color="primary">
                {t('emr.notes.deathCertificateTitle', 'Sertifikat Medis Penyebab Kematian (SMPK)')}
              </Typography>
              <IconButton size="small" onClick={toggleExpanded}>
                <Icon
                  icon={expanded ? 'eva:arrow-down-fill' : 'eva:arrow-right-fill'}
                  sx={{ color: 'primary.main' }}
                />
              </IconButton>
            </Box>

            <CompositionDocTypeRow
              display={compositionTypeDisplay ?? 'Death certificate'}
              code={compositionTypeCode ?? '64297-5'}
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
                {t('emr.notes.doctorAuthor', 'DOKTER / AUTHOR')}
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
                <Tag color={composition.status === 'final' ? 'success' : 'default'}>
                  {composition.status}
                </Tag>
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

          {/* Certificate Container with premium aesthetics */}
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderColor: 'divider',
              background: (theme) =>
                `linear-gradient(to bottom, ${theme.palette.background.paper}, ${neutralBg(theme)})`,
              borderRadius: 1.5,
              boxShadow: (theme) => iceShadow(theme, 'sm'),
            }}
          >
            {/* Header decoration of the official certificate */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, color: 'primary.dark', letterSpacing: 0.5 }}
              >
                {t('emr.notes.deathCertificateHeader', 'SERTIFIKAT MEDIS PENYEBAB KEMATIAN')}
              </Typography>
              {attester?.party?.display && (
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ fontWeight: 600, mt: 0.5 }}
                >
                  {attester.party.display.toUpperCase()}
                </Typography>
              )}
              <Divider
                sx={{
                  mt: 1.5,
                  mx: 'auto',
                  width: '60%',
                  borderWidth: 1,
                  borderColor: 'primary.main',
                }}
              />
            </Box>

            {/* Subject details */}
            {subject && (
              <Box
                sx={{
                  mb: 3,
                  p: 2,
                  bgcolor: 'background.paper',
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                  {t('emr.notes.deceasedIdentity', 'IDENTITAS JENAZAH / PASIEN')}
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' },
                    gap: 1,
                  }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.notes.patientNameUpper', 'NAMA PASIEN')}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {subject.display || '-'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.notes.medicalRecordNoId', 'NO. REKAM MEDIS / ID')}
                    </Typography>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                      {subject.reference || '-'}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}

            {/* Sections Content */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {composition.section?.map((sec: any, idx: number) => {
                const isLoincCauseOfDeath = sec.code?.coding?.some(
                  (c: any) => c.code === '79378-6'
                );
                const isLoincOtherCauses = sec.code?.coding?.some((c: any) => c.code === '69441-4');

                return (
                  <Box key={idx}>
                    <Typography
                      variant="subtitle2"
                      color="primary"
                      sx={{
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        mb: 1,
                        fontSize: '0.75rem',
                        letterSpacing: 0.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                      }}
                    >
                      <Icon
                        icon={
                          isLoincCauseOfDeath
                            ? 'solar:heart-bold'
                            : isLoincOtherCauses
                              ? 'solar:info-circle-bold'
                              : 'solar:user-bold'
                        }
                        width={16}
                      />
                      {sec.title || t('emr.notes.data', 'Data')}
                    </Typography>

                    <Paper
                      sx={{
                        p: 2,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {sec.entry?.map((ent: any, entIdx: number) => {
                          const resolved = resolveResource(ent.reference);
                          let valueStr = '-';
                          let isLocation = false;

                          if (resolved) {
                            if (resolved.resourceType === 'Location') {
                              valueStr = formatLocation(resolved);
                              isLocation = true;
                            } else if (resolved.resourceType === 'Observation') {
                              valueStr = getObservationValue(resolved);
                            }
                          } else {
                            valueStr = ent.display || '-';
                          }

                          return (
                            <Box
                              key={entIdx}
                              sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' },
                                borderBottom: entIdx < sec.entry.length - 1 ? '1px solid' : 'none',
                                borderColor: 'divider',
                                pb: entIdx < sec.entry.length - 1 ? 1.5 : 0,
                              }}
                            >
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontWeight: 500 }}
                              >
                                {ent.display ||
                                  resolved?.code?.coding?.[0]?.display ||
                                  resolved?.resourceType}
                              </Typography>
                              <Box>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 600,
                                    color: isLocation ? 'text.secondary' : 'text.primary',
                                  }}
                                >
                                  {valueStr}
                                </Typography>
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    </Paper>
                  </Box>
                );
              })}
            </Box>
          </Paper>
        </Collapse>
      </CardContent>
    </Card>
  );
}
