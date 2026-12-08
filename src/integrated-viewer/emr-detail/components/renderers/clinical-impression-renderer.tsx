import type { FHIRReference } from '~/shared/types/fhir';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Tag, Icon, DateTime } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { getPractitionerName } from '~/integrated-viewer/utils/fhir-helpers';

type ClinicalImpressionRendererProps = {
  resource: any;
  everything?: any[];
};

export function ClinicalImpressionRenderer({
  resource,
  everything = [],
}: ClinicalImpressionRendererProps) {
  const t = useLabels();
  const summary = resource.summary || resource.description || '-';
  const status = resource.status;
  const date = resource.date || resource.effectiveDateTime;
  const assessor = resource.assessor as FHIRReference;

  const assessorName = getPractitionerName(assessor, everything);

  const prognosisList = (resource.prognosisCodeableConcept || [])
    .map((concept: any) => concept.coding?.[0]?.display || concept.text)
    .filter(Boolean);

  // Helper to highlight dates and arrows in the narrative
  const formatNarrative = (text: string) => {
    if (!text) return text;

    // Split by arrows to show progression
    const parts = text.split('->');

    return parts.map((part, index) => {
      // Highlight date patterns (e.g., 19/04/2026, 21/04/2026, 06.3) as React nodes, never as HTML
      const pieces = part.split(/(\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?|\d{2}\.\d{1,2})/g);

      return (
        <span key={index}>
          {index > 0 && (
            <Icon
              icon="eva:arrow-forward-fill"
              sx={{
                mx: 0.5,
                width: 14,
                height: 14,
                verticalAlign: 'middle',
                color: 'text.disabled',
              }}
            />
          )}
          <span>
            {pieces.map((piece, i) =>
              i % 2 === 1 ? (
                <strong key={i} style={{ color: 'inherit', fontWeight: 700 }}>
                  {piece}
                </strong>
              ) : (
                piece
              )
            )}
          </span>
        </span>
      );
    });
  };

  return (
    <Box sx={{ p: 1, mb: 1 }}>
      <Box sx={{ py: 0.5 }}>
        <Typography
          variant="body2"
          sx={{
            lineHeight: 1.6,
            fontSize: '0.825rem',
            color: 'text.primary',
            whiteSpace: 'pre-wrap',
          }}
        >
          {formatNarrative(summary)}
        </Typography>

        {prognosisList.length > 0 && (
          <Box sx={{ mt: 1, borderTop: '1px dashed', borderColor: 'divider', pt: 1 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, display: 'block', mb: 0.25 }}
            >
              {t('emr.renderers.clinicalImpression.prognosis', 'PROGNOSIS')}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.primary' }}>
              {prognosisList.join(', ')}
            </Typography>
          </Box>
        )}
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2,
          mt: 1,
          px: 0.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="overline" color="text.disabled" sx={{ fontSize: '0.6rem' }}>
            {t('emr.renderers.clinicalImpression.by', 'OLEH:')}
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.7rem' }}
          >
            {assessorName || '-'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="overline" color="text.disabled" sx={{ fontSize: '0.6rem' }}>
            {t('emr.renderers.clinicalImpression.time', 'WAKTU:')}
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.7rem' }}
          >
            {date ? <DateTime date={date} format="DD/MM/YY HH:mm" /> : '-'}
          </Typography>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Tag
          color="default"
          variant="soft"
          sx={{ height: 16, fontSize: '0.55rem', textTransform: 'uppercase' }}
        >
          {status}
        </Tag>
      </Box>
    </Box>
  );
}
