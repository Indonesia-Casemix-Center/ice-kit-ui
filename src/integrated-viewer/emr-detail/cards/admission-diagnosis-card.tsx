import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

type AdmissionDiagnosisCardProps = {
  diagnoses: any[];
  resolveCondition: (ref: string) => any;
};

export function AdmissionDiagnosisCard({
  diagnoses,
  resolveCondition,
}: AdmissionDiagnosisCardProps) {
  const t = useLabels();
  return (
    <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
        {t('emr.docs.admissionDiagnosisTitle', 'Diagnosis Awal (Admission Diagnosis)')}
      </Typography>
      {diagnoses.length > 0 ? (
        <Stack spacing={1}>
          {diagnoses.map((d: any, admissionIdx: number) => {
            const condition = resolveCondition(d.condition?.reference || '');
            const display =
              d.condition?.display ||
              condition?.code?.coding?.[0]?.display ||
              condition?.code?.text ||
              d.condition?.reference ||
              '—';
            const rank = d.rank;
            const useCode = d.use?.coding?.[0]?.code || '';
            const useDisplay = d.use?.coding?.[0]?.display || '';

            return (
              <Box key={admissionIdx}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {rank ? `[Rank ${rank}] ` : ''}
                  {display}
                </Typography>
                {(useCode || useDisplay) && (
                  <Typography variant="caption" color="text.secondary">
                    {t('emr.docs.usePrefix', 'Use:')} {useDisplay || useCode}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {t('emr.docs.noAdmissionDiagnosis', 'Tidak ada diagnosis awal tercatat')}
        </Typography>
      )}
    </Paper>
  );
}
