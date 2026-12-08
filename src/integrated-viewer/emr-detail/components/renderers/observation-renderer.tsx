import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { CopyableChip } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  getObservationValue,
  getTriageValueCoding,
  observationHasComponent,
  isObservationValueStringOnly,
  isAbnormalObservationInterpretation,
} from '~/integrated-viewer/utils/fhir-helpers';

type ObservationRendererProps = {
  resource: any;
  showCaptions?: boolean;
  asResult?: boolean;
};

const STRING_ONLY_NILAI_SX = {
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
} as const;

export function ObservationRenderer({
  resource,
  asResult = false,
  showCaptions = true,
}: ObservationRendererProps) {
  const t = useLabels();
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || '-';
  const code = resource.code?.coding?.[0]?.code || '-';
  const system = resource.code?.coding?.[0]?.system || '';
  // const category = resource.category?.[0]?.coding?.[0]?.display || resource.category?.[0]?.text || '';
  // const effective = resource.effectiveDateTime || resource.effectivePeriod?.start;
  const interpretationConcept = Array.isArray(resource.interpretation)
    ? resource.interpretation[0]
    : undefined;
  const fhirInterpretation =
    interpretationConcept?.coding?.[0]?.display || interpretationConcept?.text || '';
  const isAbnormal = isAbnormalObservationInterpretation(
    interpretationConcept ?? fhirInterpretation
  );
  const abnormalValueSx = isAbnormal ? { color: 'error.main', fontWeight: 700 } : undefined;
  const triageValueCoding = getTriageValueCoding(resource);
  const referenceRange = Array.isArray(resource.referenceRange) ? resource.referenceRange : [];
  const components = Array.isArray(resource.component) ? resource.component : [];
  // const components: any[] = [];

  const hasComponent = observationHasComponent(resource);
  const value = getObservationValue(resource);
  const isStringOnly = !hasComponent && isObservationValueStringOnly(resource);
  const renderMainObservation = true;

  const theme = useTheme();
  const isBelowMd = useMediaQuery(theme.breakpoints.down('md')) || true;
  const showInnerCaptions = isBelowMd;

  const renderReferenceRange = (ranges: any[]) =>
    ranges.length > 0
      ? ranges.map((rr: any, i: number) => {
          const low = rr.low
            ? `${rr.low.value ?? ''}${rr.low.unit ? ` ${rr.low.unit}` : ''}`
            : null;
          const high = rr.high
            ? `${rr.high.value ?? ''}${rr.high.unit ? ` ${rr.high.unit}` : ''}`
            : null;
          const text =
            rr.text ||
            (low || high ? `${low ?? ''}${low && high ? ' - ' : ''}${high ?? ''}` : null);
          return (
            <Typography
              key={`rr-${i}`}
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block' }}
            >
              {t('emr.renderers.observation.normal', 'Normal:')} {text || '—'}
            </Typography>
          );
        })
      : '-';

  return (
    <Box>
      {renderMainObservation && (
        <Box
          sx={{
            px: 2,
            py: 0.5,
          }}
        >
          {/* <Typography variant="caption" color="text.secondary" component="div">
              ID: <CopyableChip value={resource.id || '-'}/> ${value}
            </Typography> */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: '1fr',
                md: isStringOnly ? '1fr 3fr' : '1fr 1fr 1fr 1fr',
              },
            }}
          >
            <Box
              sx={{
                ml: asResult ? 2 : 0,
              }}
            >
              {showInnerCaptions && (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('emr.renderers.observation.description', 'DESKRIPSI')}
                  </Typography>
                </Box>
              )}
              <Typography variant="body2" component="div">
                {display} <CopyableChip value={code} system={system || undefined} />
              </Typography>
            </Box>
            {!isStringOnly && (
              <Box sx={{ pl: 1.25 }}>
                {showInnerCaptions && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.renderers.observation.interpretation', 'INTERPRETASI')}
                    </Typography>
                  </Box>
                )}
                {fhirInterpretation ? (
                  <Typography variant="body2" sx={abnormalValueSx}>
                    {fhirInterpretation}
                  </Typography>
                ) : triageValueCoding ? (
                  <Typography variant="body2" component="div">
                    {triageValueCoding.display || '-'}{' '}
                    <CopyableChip
                      value={triageValueCoding.code}
                      system={triageValueCoding.system || undefined}
                    />
                  </Typography>
                ) : (
                  <Typography variant="body2">-</Typography>
                )}
              </Box>
            )}
            <Box>
              {showInnerCaptions && (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('emr.renderers.observation.value', 'NILAI')}
                  </Typography>
                </Box>
              )}
              <Typography
                variant="body2"
                sx={{
                  ...abnormalValueSx,
                  ...(isStringOnly ? STRING_ONLY_NILAI_SX : undefined),
                }}
              >
                {!hasComponent && value}
              </Typography>
            </Box>
            {!isStringOnly && (
              <Box>
                {showInnerCaptions && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.renderers.observation.reference', 'REFERENSI')}
                    </Typography>
                  </Box>
                )}
                <Typography variant="body2">{renderReferenceRange(referenceRange)}</Typography>
              </Box>
            )}
          </Box>
        </Box>
      )}

      <Box>
        {components.map((component: any, idx: number) => {
          const compDisplay =
            component.code?.coding?.[0]?.display ||
            component.code?.text ||
            `${t('emr.renderers.observation.component', 'Komponen')} ${idx + 1}`;
          const compCode = component.code?.coding?.[0]?.code || '-';
          const compSystem = component.code?.coding?.[0]?.system || '';
          const compInterpretationConcept = Array.isArray(component.interpretation)
            ? component.interpretation[0]
            : undefined;
          const compInterpretation =
            compInterpretationConcept?.coding?.[0]?.display ||
            compInterpretationConcept?.text ||
            '-';
          const isCompAbnormal = isAbnormalObservationInterpretation(
            compInterpretationConcept ?? compInterpretation
          );
          const compAbnormalValueSx = isCompAbnormal
            ? { color: 'error.main', fontWeight: 700 }
            : undefined;
          const compValue = getObservationValue(component);
          const compReferenceRange = Array.isArray(component.referenceRange)
            ? component.referenceRange
            : [];
          const isCompStringOnly = isObservationValueStringOnly(component);

          return (
            <Box
              key={`component-${idx}`}
              sx={{
                pl: 4,
                pr: 3,
                py: 0.5,
                backgroundColor: (muiTheme) =>
                  idx % 2 === 1 ? alpha(muiTheme.palette.grey[500], 0.1) : 'transparent',
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr',
                  md: isCompStringOnly ? '1fr 3fr' : '1fr 1fr 1fr 1fr',
                },
              }}
            >
              <Box>
                {showInnerCaptions && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.renderers.observation.description', 'DESKRIPSI')}
                    </Typography>
                  </Box>
                )}
                <Typography variant="body2" component="div">
                  {compDisplay} <CopyableChip value={compCode} system={compSystem || undefined} />
                </Typography>
              </Box>
              {!isCompStringOnly && (
                <Box>
                  {showInnerCaptions && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        {t('emr.renderers.observation.interpretation', 'INTERPRETASI')}
                      </Typography>
                    </Box>
                  )}
                  <Typography variant="body2" sx={compAbnormalValueSx}>
                    {compInterpretation}
                  </Typography>
                </Box>
              )}
              <Box>
                {showInnerCaptions && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.renderers.observation.value', 'NILAI')}
                    </Typography>
                  </Box>
                )}
                <Typography
                  variant="body2"
                  sx={{
                    ...compAbnormalValueSx,
                    ...(isCompStringOnly ? STRING_ONLY_NILAI_SX : undefined),
                  }}
                >
                  {compValue}
                </Typography>
              </Box>
              {!isCompStringOnly && (
                <Box>
                  {showInnerCaptions && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        {t('emr.renderers.observation.reference', 'REFERENSI')}
                      </Typography>
                    </Box>
                  )}
                  <Typography variant="body2">
                    {renderReferenceRange(compReferenceRange)}
                  </Typography>
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
