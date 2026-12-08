import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { Tag, Icon } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { prettyDate } from '../../utils';
import { ResourceActionsMenu } from './renderers/resource-actions-menu';

type CompositionHeaderProps = {
  title: string;
  type?: string;
  status?: string;
  date?: string;
  authorName?: string;
  payload: any;
  hasProvenance?: boolean;
  provenanceLoading?: boolean;
  signature?: string | null;
  onVerifySignature?: () => void;
};

export function CompositionHeader({
  title,
  type,
  status,
  date,
  authorName,
  payload,
  hasProvenance,
  provenanceLoading,
  signature,
  onVerifySignature,
}: CompositionHeaderProps) {
  const t = useLabels();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.main' }}>
            {title}
          </Typography>
          {provenanceLoading ? (
            <Tag
              variant="soft"
              color="default"
              startIcon={
                <Box component="span" sx={{ display: 'inline-flex', lineHeight: 0 }}>
                  <CircularProgress size={14} />
                </Box>
              }
            >
              {t('emr.docs.checking', 'Memeriksa...')}
            </Tag>
          ) : (
            hasProvenance !== undefined &&
            (hasProvenance ? (
              <Tag
                variant="soft"
                color="success"
                startIcon={<Icon icon="solar:verified-check-bold" width={14} />}
              >
                {t('emr.docs.signed', 'Signed')}
              </Tag>
            ) : (
              <Tag
                variant="soft"
                color="warning"
                startIcon={<Icon icon="solar:danger-triangle-bold" width={14} />}
              >
                {t('emr.docs.notSigned', 'Not Signed')}
              </Tag>
            ))
          )}
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1 }}>
          {type && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t('emr.docs.documentType', 'Jenis Dokumen')}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {type}
              </Typography>
            </Box>
          )}
          {status && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t('emr.docs.status', 'Status')}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {status === 'final' ? 'Final' : status === 'preliminary' ? 'Preliminary' : status}
              </Typography>
            </Box>
          )}
          {date && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t('emr.docs.documentDate', 'Tanggal Dokumen')}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {prettyDate(date)}
              </Typography>
            </Box>
          )}
          {authorName && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t('emr.docs.createdBy', 'Dibuat Oleh')}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {authorName}
              </Typography>
            </Box>
          )}
          {signature && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t('emr.docs.signature', 'Signature')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    fontFamily: 'monospace',
                    fontSize: '0.75rem',
                    maxWidth: '200px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={signature}
                >
                  {signature}
                </Typography>
                {onVerifySignature && (
                  <Button
                    size="small"
                    variant="outlined"
                    sx={{
                      minWidth: 'auto',
                      px: 1,
                      py: 0.25,
                      fontSize: '0.7rem',
                      height: '24px',
                    }}
                    onClick={onVerifySignature}
                  >
                    {t('emr.docs.verify', 'Verify')}
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Box>
      </Box>
      <Box>
        <ResourceActionsMenu payload={payload} />
      </Box>
    </Box>
  );
}
