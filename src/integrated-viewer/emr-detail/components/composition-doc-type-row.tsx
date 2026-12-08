import type { Theme, SxProps } from '@mui/material/styles';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { CopyableChip } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

type CompositionDocTypeRowProps = {
  display?: string;
  code?: string;
  system?: string;
  sx?: SxProps<Theme>;
};

const rootSx: SxProps<Theme> = {
  mb: 1,
  mt: 1,
  px: 0,
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'column', md: 'column', lg: 'row' },
  alignItems: {
    xs: 'flex-start',
    sm: 'flex-start',
    md: 'flex-start',
    lg: 'center',
  },
  gap: 0.5,
};

export function CompositionDocTypeRow({ display, code, system, sx }: CompositionDocTypeRowProps) {
  const t = useLabels();
  if (!display && !code) {
    return null;
  }

  return (
    <Box sx={[rootSx, ...(sx ? (Array.isArray(sx) ? sx : [sx]) : [])]}>
      <Typography variant="caption" color="text.secondary">
        {t('emr.docs.docTypePrefix', 'DOC TYPE:')}
      </Typography>
      <Typography component="div">
        {display}
        {code && <CopyableChip value={code} system={system} />}
      </Typography>
    </Box>
  );
}
