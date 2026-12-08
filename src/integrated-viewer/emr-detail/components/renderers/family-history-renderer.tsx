import { Box } from '@mui/material';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

type FamilyHistoryRendererProps = {
  resource: any;
};

export function FamilyHistoryRenderer({ resource }: FamilyHistoryRendererProps) {
  const t = useLabels();
  const conditionObj = resource.condition?.[0];
  const condition =
    conditionObj?.code?.coding?.[0]?.display || conditionObj?.code?.text || 'Family History';
  const relationship = resource.relationship?.coding?.[0]?.display || resource.relationship?.text;
  const outcome = conditionObj?.outcome?.coding?.[0]?.display || conditionObj?.outcome?.text;
  const onsetString =
    conditionObj?.onsetString || conditionObj?.onsetAge?.value || conditionObj?.onsetDate;
  const note = resource.note?.[0]?.text;

  return (
    <Box sx={{ py: 0.5 }}>
      <Typography variant="body2">
        <strong>{condition}</strong>
      </Typography>
      {relationship && (
        <Typography variant="caption" display="block" color="text.secondary">
          {t('emr.renderers.familyHistory.relationship', 'Hubungan / Relationship:')} {relationship}
        </Typography>
      )}
      {onsetString && (
        <Typography variant="caption" display="block" color="text.secondary">
          {t('emr.renderers.familyHistory.onset', 'Onset / Catatan:')} {onsetString}
        </Typography>
      )}
      {outcome && (
        <Typography variant="caption" display="block" color="text.secondary">
          {t('emr.renderers.familyHistory.outcome', 'Hasil / Outcome:')} {outcome}
        </Typography>
      )}
      {note && (
        <Typography variant="caption" display="block" color="text.secondary">
          {t('emr.renderers.familyHistory.note', 'Catatan:')} {note}
        </Typography>
      )}
    </Box>
  );
}
