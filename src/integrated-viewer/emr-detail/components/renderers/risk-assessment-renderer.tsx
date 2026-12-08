import type { TagColor } from '~/ui';
import type { FHIRReference } from '~/shared/types/fhir';
import type { Theme, SxProps } from '@mui/material/styles';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { Tag, CopyableChip } from '~/ui';
import { fDateTime } from '~/shared/format-time';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  lookupRefResource,
  getPractitionerName,
  getFriendlyCodeSystemName,
  getCodeableConceptDisplay,
} from '~/integrated-viewer/utils/fhir-helpers';

type RiskAssessmentRendererProps = {
  resource: any;
  everything?: any[];
};

type ProbabilityChip = {
  text: string;
  color?: TagColor;
  sx?: SxProps<Theme>;
};

/** Clinical risk bands: green <10%, amber 10–30%, orange 30–50%, red ≥50%. */
function getProbabilityChipStyle(probabilityDecimal: number): SxProps<Theme> {
  let main = '#16A34A'; // low / green
  if (probabilityDecimal >= 0.5) {
    main = '#DC2626'; // critical / red
  } else if (probabilityDecimal >= 0.3) {
    main = '#EA580C'; // high / orange
  } else if (probabilityDecimal >= 0.1) {
    main = '#D97706'; // moderate / amber
  }

  return {
    color: main,
    bgcolor: alpha(main, 0.16),
  };
}

function formatProbability(prediction: any): ProbabilityChip | null {
  if (typeof prediction?.probabilityDecimal === 'number') {
    return {
      text: `${Math.round(prediction.probabilityDecimal * 100)}%`,
      sx: getProbabilityChipStyle(prediction.probabilityDecimal),
    };
  }

  const qualitative = getCodeableConceptDisplay(prediction?.qualitativeRisk);
  if (qualitative) return { text: qualitative, color: 'default' };

  const low = prediction?.probabilityRange?.low?.value;
  const high = prediction?.probabilityRange?.high?.value;
  if (typeof low === 'number' || typeof high === 'number') {
    const lowPct = typeof low === 'number' ? `${Math.round(low * 100)}%` : '?';
    const highPct = typeof high === 'number' ? `${Math.round(high * 100)}%` : '?';
    return { text: `${lowPct}–${highPct}`, color: 'default' };
  }

  return null;
}

function resolveReferenceLabel(
  reference: FHIRReference | undefined,
  everything: any[]
): string | null {
  if (!reference?.reference && !reference?.display) return null;

  const resolved = reference.reference ? lookupRefResource(reference.reference, everything) : null;

  if (resolved) {
    const fromCode = getCodeableConceptDisplay(resolved.code);
    if (fromCode) return fromCode;
    if (typeof resolved.text?.div === 'string' && resolved.text.div.trim()) {
      return resolved.text.div
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
  }

  if (reference.display?.trim()) return reference.display.trim();

  const refId = reference.reference?.split('/').pop();
  return refId || reference.reference || null;
}

export function RiskAssessmentRenderer({ resource, everything = [] }: RiskAssessmentRendererProps) {
  const t = useLabels();
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || 'Risk Assessment';
  const code = resource.code?.coding?.[0]?.code || '-';
  const system = resource.code?.coding?.[0]?.system || '-';
  const date = resource.occurrenceDateTime || resource.occurrencePeriod?.start;
  const status = resource.status;
  const performerName = getPractitionerName(resource.performer as FHIRReference, everything);

  const predictions: any[] = Array.isArray(resource.prediction) ? resource.prediction : [];
  const predictionItems = predictions.map((prediction: any) => ({
    outcome: getCodeableConceptDisplay(prediction.outcome) || '-',
    probability: formatProbability(prediction),
    rationale: typeof prediction.rationale === 'string' ? prediction.rationale.trim() : '',
  }));

  const conditionLabel = resolveReferenceLabel(resource.condition, everything);

  const reasonLabels = [
    ...(Array.isArray(resource.reasonCode)
      ? resource.reasonCode.map((c: unknown) => getCodeableConceptDisplay(c)).filter(Boolean)
      : []),
    ...(Array.isArray(resource.reasonReference)
      ? resource.reasonReference
          .map((ref: FHIRReference) => resolveReferenceLabel(ref, everything))
          .filter(Boolean)
      : []),
  ] as string[];

  const methodDisplay = getCodeableConceptDisplay(resource.method);

  const mitigation = typeof resource.mitigation === 'string' ? resource.mitigation.trim() : '';
  const notes = resource.note?.map((n: any) => n.text).filter(Boolean) || [];

  const hasSecondaryRow =
    predictionItems.length > 0 ||
    Boolean(conditionLabel) ||
    reasonLabels.length > 0 ||
    Boolean(methodDisplay);

  const hasMitigationOrNotes = Boolean(mitigation) || notes.length > 0;
  const mitigationNotesCaption =
    mitigation && notes.length > 0
      ? t('emr.renderers.risk.mitigationNotes', 'MITIGASI / CATATAN')
      : mitigation
        ? t('emr.renderers.risk.mitigation', 'MITIGASI')
        : t('emr.renderers.risk.notes', 'CATATAN');

  return (
    <Box>
      <Box
        sx={{
          pl: 2,
          pr: 4,
          py: 0.5,
          pb: 1,
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr 1fr' },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.risk.risk', 'RISIKO')}
            </Typography>
            <Typography variant="body2" component="div">
              {display} <CopyableChip value={code} system={system !== '-' ? system : undefined} />{' '}
              <Typography
                component="span"
                variant="caption"
                sx={{ fontSize: '0.65rem' }}
                color="text.secondary"
              >
                {getFriendlyCodeSystemName(system)}
              </Typography>
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.risk.performer', 'PERFORMER')}
            </Typography>
            <Typography variant="body2">{performerName || '-'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.risk.time', 'WAKTU')}
            </Typography>
            <Typography variant="body2">{date ? fDateTime(date) : '-'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.risk.status', 'STATUS')}
            </Typography>
            <Typography variant="body2">
              <Tag>{status}</Tag>
            </Typography>
          </Box>
        </Box>

        {hasSecondaryRow && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr 1fr' },
              gap: 2,
              mt: 1.5,
            }}
          >
            {predictionItems.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('emr.renderers.risk.prediction', 'PREDIKSI')}
                </Typography>
                {predictionItems.map((item, index) => (
                  <Box key={index} sx={{ mb: index < predictionItems.length - 1 ? 0.5 : 0 }}>
                    <Typography
                      variant="body2"
                      sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
                    >
                      {item.outcome}
                      {item.probability && (
                        <Tag
                          {...(item.probability.color ? { color: item.probability.color } : {})}
                          variant="soft"
                          sx={{
                            fontSize: '0.75rem',
                            height: 16,
                            ...item.probability.sx,
                          }}
                        >
                          {item.probability.text}
                        </Tag>
                      )}
                    </Typography>
                    {item.rationale && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block' }}
                      >
                        {item.rationale}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            )}
            {conditionLabel && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('emr.renderers.risk.condition', 'KONDISI')}
                </Typography>
                <Typography variant="body2">{conditionLabel}</Typography>
              </Box>
            )}
            {reasonLabels.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('emr.renderers.risk.reason', 'ALASAN')}
                </Typography>
                <Typography variant="body2">{reasonLabels.join(', ')}</Typography>
              </Box>
            )}
            {methodDisplay && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('emr.renderers.risk.method', 'METODE')}
                </Typography>
                <Typography variant="body2">{methodDisplay}</Typography>
              </Box>
            )}
          </Box>
        )}

        {hasMitigationOrNotes && (
          <Box sx={{ mt: 1.5, p: 1, bgcolor: 'background.neutral', borderRadius: 0.75 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, display: 'block', mb: 0.25 }}
            >
              {mitigationNotesCaption}
            </Typography>
            {mitigation && (
              <Typography
                variant="body2"
                sx={{ fontSize: '0.8rem', color: 'text.primary', whiteSpace: 'pre-wrap' }}
              >
                {mitigation}
              </Typography>
            )}
            {notes.map((noteText: string, index: number) => (
              <Typography
                key={index}
                variant="body2"
                sx={{ fontSize: '0.8rem', color: 'text.primary', whiteSpace: 'pre-wrap' }}
              >
                {noteText}
              </Typography>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
