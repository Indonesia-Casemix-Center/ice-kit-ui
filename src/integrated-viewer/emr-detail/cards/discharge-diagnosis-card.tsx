import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

type DischargeDiagnosisCardProps = {
  primaryDiagnoses: any[];
  secondaryDiagnoses: any[];
  dischargeDiagnoses: any[];
  finalDischargeDiagnoses: any[];
  resolveCondition: (ref: string) => any;
};

export function DischargeDiagnosisCard({
  primaryDiagnoses,
  secondaryDiagnoses,
  dischargeDiagnoses,
  finalDischargeDiagnoses,
  resolveCondition,
}: DischargeDiagnosisCardProps) {
  const t = useLabels();
  return (
    <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
        {t('emr.docs.dischargeDiagnosisTitle', 'Diagnosis Akhir (Discharge Diagnosis)')}
      </Typography>
      {finalDischargeDiagnoses.length > 0 ? (
        <Stack spacing={1.5}>
          {/* Primary Diagnosis */}
          {primaryDiagnoses.length > 0 && (
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}
              >
                {t('emr.docs.primaryDiagnosisRank1', 'Diagnosis Primer (Rank 1)')}
              </Typography>
              {primaryDiagnoses.map((d: any, primaryIdx: number) => {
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
                  <Box key={primaryIdx} sx={{ mb: 0.5 }}>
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
            </Box>
          )}

          {/* Secondary Diagnoses */}
          {secondaryDiagnoses.length > 0 && (
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}
              >
                {t('emr.docs.secondaryDiagnosisComorbidities', 'Diagnosis Sekunder / Komorbiditas')}{' '}
                ({secondaryDiagnoses.length})
              </Typography>
              {secondaryDiagnoses.map((d: any, secondaryIdx: number) => {
                const condition = resolveCondition(d.condition?.reference || '');
                const display =
                  d.condition?.display ||
                  condition?.code?.coding?.[0]?.display ||
                  condition?.code?.text ||
                  d.condition?.reference ||
                  '—';
                const rank = d.rank;

                return (
                  <Typography key={secondaryIdx} variant="body2" sx={{ mb: 0.5 }}>
                    {rank ? `[Rank ${rank}] ` : ''}• {display}
                  </Typography>
                );
              })}
            </Box>
          )}

          {/* If no primary/secondary but has discharge diagnoses */}
          {primaryDiagnoses.length === 0 &&
            secondaryDiagnoses.length === 0 &&
            dischargeDiagnoses.length > 0 && (
              <Stack spacing={1}>
                {dischargeDiagnoses.map((d: any, dischargeIdx: number) => {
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
                    <Box key={dischargeIdx}>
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
            )}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {t('emr.docs.noDischargeDiagnosis', 'Tidak ada diagnosis akhir tercatat')}
        </Typography>
      )}
    </Paper>
  );
}
