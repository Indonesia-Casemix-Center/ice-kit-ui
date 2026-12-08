import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { Tag, Icon, tone } from '~/ui';
import { fDateTime } from '~/shared/format-time';
import { useLabels } from '~/provider/ice-kit-provider';

import { diffJson, formatDiffValue, type JsonDiffChange } from '../utils/json-diff';

const HISTORY_DATE_FORMAT = 'DD MMM YYYY HH:mm';

export type DiffVersionMeta = {
  versionId: string;
  lastUpdated?: string;
  resource: unknown;
};

type ResourceHistoryDiffModalProps = {
  open: boolean;
  versionA: DiffVersionMeta | null;
  versionB: DiffVersionMeta | null;
  onClose: () => void;
  onOpenRaw: (payload: unknown) => void;
};

function truncateId(value: string, maxLength = 16): string {
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength)}…`;
}

function DiffKindLabel({ kind }: { kind: JsonDiffChange['kind'] }) {
  const t = useLabels();
  const color = kind === 'added' ? 'success' : kind === 'removed' ? 'error' : 'warning';
  const text =
    kind === 'added'
      ? t('emr.dialogs.added', 'Added')
      : kind === 'removed'
        ? t('emr.dialogs.removed', 'Removed')
        : t('emr.dialogs.changed', 'Changed');
  return (
    <Tag color={color} variant="soft" sx={{ flexShrink: 0 }}>
      {text}
    </Tag>
  );
}

function VersionHeader({ label, meta }: { label: string; meta: DiffVersionMeta }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontFamily: 'monospace' }} noWrap>
        {truncateId(meta.versionId, 28)}
      </Typography>
      {meta.lastUpdated && (
        <Typography variant="caption" color="text.secondary">
          {fDateTime(meta.lastUpdated, HISTORY_DATE_FORMAT)}
        </Typography>
      )}
    </Box>
  );
}

export function ResourceHistoryDiffModal({
  open,
  versionA,
  versionB,
  onClose,
  onOpenRaw,
}: ResourceHistoryDiffModalProps) {
  const t = useLabels();
  const changes = versionA && versionB ? diffJson(versionA.resource, versionB.resource) : [];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { height: '80vh' } }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="h6">
            {t('emr.dialogs.compareVersions', 'Bandingkan Versi')}
          </Typography>
          {versionA && versionB && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr auto 1fr' },
                gap: 1.5,
                alignItems: 'center',
              }}
            >
              <VersionHeader label={t('emr.dialogs.versionA', 'Versi A')} meta={versionA} />
              <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
                →
              </Typography>
              <VersionHeader label={t('emr.dialogs.versionB', 'Versi B')} meta={versionB} />
            </Box>
          )}
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        {changes.length === 0 ? (
          <Box sx={{ p: 3 }}>
            <Alert severity="info">{t('emr.dialogs.noDifferences', 'Tidak ada perbedaan')}</Alert>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {changes.length} {t('emr.dialogs.differencesCount', 'perbedaan')}
              </Typography>
            </Box>
            <Divider />
            {changes.map((change) => (
              <Box
                key={`${change.kind}:${change.path}`}
                sx={{
                  px: 2,
                  py: 1.5,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <DiffKindLabel kind={change.kind} />
                  <Typography
                    variant="caption"
                    sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}
                  >
                    {change.path}
                  </Typography>
                </Box>
                {change.kind !== 'added' && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.dialogs.before', 'Before')}
                    </Typography>
                    <Typography
                      component="pre"
                      variant="caption"
                      sx={{
                        m: 0,
                        mt: 0.5,
                        p: 1,
                        borderRadius: 1,
                        bgcolor: (theme) => tone(theme, 'error', 'lighter'),
                        fontFamily: 'monospace',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        maxHeight: 160,
                        overflow: 'auto',
                      }}
                    >
                      {formatDiffValue(change.before)}
                    </Typography>
                  </Box>
                )}
                {change.kind !== 'removed' && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.dialogs.after', 'After')}
                    </Typography>
                    <Typography
                      component="pre"
                      variant="caption"
                      sx={{
                        m: 0,
                        mt: 0.5,
                        p: 1,
                        borderRadius: 1,
                        bgcolor: (theme) => tone(theme, 'success', 'lighter'),
                        fontFamily: 'monospace',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        maxHeight: 160,
                        overflow: 'auto',
                      }}
                    >
                      {formatDiffValue(change.after)}
                    </Typography>
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, gap: 1, flexWrap: 'wrap' }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon icon="solar:file-text-bold" width={16} />}
          disabled={!versionA}
          onClick={() => versionA && onOpenRaw(versionA.resource)}
        >
          {t('emr.dialogs.viewJsonA', 'View JSON A')}
        </Button>
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon icon="solar:file-text-bold" width={16} />}
          disabled={!versionB}
          onClick={() => versionB && onOpenRaw(versionB.resource)}
        >
          {t('emr.dialogs.viewJsonB', 'View JSON B')}
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button onClick={onClose}>{t('common.close', 'Tutup')}</Button>
      </DialogActions>
    </Dialog>
  );
}
