import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';
import { Tag, DateTime, neutralBg, CopyableChip } from '~/ui';
import {
  getPractitionerName,
  getFriendlyCodeSystemName,
} from '~/integrated-viewer/utils/fhir-helpers';

type ProcedureRendererProps = {
  resource: any;
  everything?: any[];
};

export function ProcedureRenderer({ resource, everything = [] }: ProcedureRendererProps) {
  const t = useLabels();
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || 'Procedure';
  const code = resource.code?.coding?.[0]?.code || '-';
  const system = resource.code?.coding?.[0]?.system || '-';
  const performedStart = resource.performedDateTime || resource.performedPeriod?.start;
  const status = resource.status;

  const performer = resource.performer?.[0]?.actor;
  const performerName = getPractitionerName(performer, everything);

  const notes = resource.note?.map((n: any) => n.text).filter(Boolean) || [];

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
              {t('emr.renderers.procedure.procedure', 'PROSEDUR')}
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
              {t('emr.renderers.procedure.performer', 'PERFORMER')}
            </Typography>
            <Typography variant="body2">{performerName || '-'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.procedure.timePerformed', 'WAKTU DIKERJAKAN')}
            </Typography>
            <Typography variant="body2">
              <DateTime date={performedStart} format="DD MMM YYYY HH:mm" />
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.procedure.status', 'STATUS')}
            </Typography>
            <Typography variant="body2">
              <Tag>{status}</Tag>
            </Typography>
          </Box>
        </Box>

        {notes.length > 0 && (
          <Box sx={{ mt: 1.5, p: 1, bgcolor: neutralBg, borderRadius: 0.75 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, display: 'block', mb: 0.25 }}
            >
              {t('emr.renderers.procedure.notesOrEducation', 'CATATAN / EDUKASI')}
            </Typography>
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
