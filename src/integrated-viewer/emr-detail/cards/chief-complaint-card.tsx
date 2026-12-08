import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';

type ChiefComplaintCardProps = {
  complaints: any[];
  resolveCondition: (ref: string) => any;
};

export function ChiefComplaintCard({ complaints, resolveCondition }: ChiefComplaintCardProps) {
  const t = useLabels();
  return (
    <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
        {t('emr.docs.chiefComplaintTitle', 'Keluhan Utama (Chief Complaint)')}
      </Typography>
      {complaints.length > 0 ? (
        <Stack spacing={1}>
          {complaints.map((d: any, complaintIdx: number) => {
            const condition = resolveCondition(d.condition?.reference || '');
            const display =
              d.condition?.display ||
              condition?.code?.coding?.[0]?.display ||
              condition?.code?.text ||
              d.condition?.reference ||
              '—';
            const rank = d.rank;

            return (
              <Box key={complaintIdx}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {rank ? `[Rank ${rank}] ` : ''}
                  {display}
                </Typography>
              </Box>
            );
          })}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {t('emr.docs.noChiefComplaint', 'Tidak ada keluhan utama tercatat')}
        </Typography>
      )}
    </Paper>
  );
}
