import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

import { prettyDate } from '../../utils';

type EncounterInfoCardProps = {
  encounterClass: string;
  encounterStart?: string;
  encounterEnd?: string;
  los: string | number | null;
  losHours: number | null;
  locationDisplay: string;
  serviceProvider: string;
};

export function EncounterInfoCard({
  encounterClass,
  encounterStart,
  encounterEnd,
  los,
  losHours,
  locationDisplay,
  serviceProvider,
}: EncounterInfoCardProps) {
  const t = useLabels();
  return (
    <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
        {t('emr.docs.encounterInfoTitle', 'Informasi Kunjungan')}
      </Typography>
      <Stack spacing={0.5}>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.careClass', 'Kelas Rawat')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {encounterClass}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.admissionDatePeriodStart', 'Tanggal Masuk (Period Start)')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {prettyDate(encounterStart)}
          </Typography>
        </Box>
        {encounterEnd && (
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.docs.dischargeDatePeriodEnd', 'Tanggal Keluar (Period End)')}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {prettyDate(encounterEnd)}
            </Typography>
          </Box>
        )}
        {los !== null && (
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.docs.lengthOfStay', 'Lama Rawat (Length of Stay)')}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {typeof los === 'number' ? `${los} ${t('emr.docs.days', 'hari')}` : los}
              {losHours !== null && typeof los === 'number' && (
                <Typography
                  component="span"
                  variant="caption"
                  color="text.secondary"
                  sx={{ ml: 1 }}
                >
                  ({losHours} {t('emr.docs.hours', 'jam')})
                </Typography>
              )}
            </Typography>
          </Box>
        )}
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.location', 'Lokasi')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {locationDisplay}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            {t('emr.docs.healthcareFacility', 'Fasilitas Kesehatan')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {serviceProvider}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}
