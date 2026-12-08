import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

type PatientInfoCardProps = {
  patientName: string;
  patientId?: string | null;
};

export function PatientInfoCard({ patientName, patientId }: PatientInfoCardProps) {
  const t = useLabels();
  return (
    <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
        {t('emr.docs.patientInfoTitle', 'Informasi Pasien')}
      </Typography>
      <Stack spacing={0.5}>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.name', 'Nama')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {patientName}
          </Typography>
        </Box>
        {patientId && (
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.docs.patientId', 'Patient ID')}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {patientId}
            </Typography>
          </Box>
        )}
      </Stack>
    </Paper>
  );
}
