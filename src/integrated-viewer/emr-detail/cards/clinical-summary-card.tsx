import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

type ClinicalSummaryCardProps = {
  proceduresCount: number;
  medicationRequestsCount: number;
  serviceRequestsCount: number;
  vitalSignsCount: number;
};

export function ClinicalSummaryCard({
  proceduresCount,
  medicationRequestsCount,
  serviceRequestsCount,
  vitalSignsCount,
}: ClinicalSummaryCardProps) {
  const t = useLabels();
  return (
    <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
        {t('emr.docs.clinicalSummaryTitle', 'Ringkasan Klinis')}
      </Typography>
      <Stack spacing={0.5}>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.procedures', 'Prosedur')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {proceduresCount} {t('emr.docs.proceduresRecorded', 'prosedur tercatat')}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.prescribedMedications', 'Obat yang Diresepkan')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {medicationRequestsCount} {t('emr.docs.prescriptions', 'resep')}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.diagnosticTests', 'Pemeriksaan Penunjang')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {serviceRequestsCount} {t('emr.docs.requests', 'permintaan')}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.vitalSigns', 'Tanda Vital')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {vitalSignsCount} {t('emr.docs.measurements', 'pengukuran')}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}
