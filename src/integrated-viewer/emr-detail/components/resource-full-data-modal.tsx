import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { useLabels } from '~/provider/ice-kit-provider';

type ResourceFullDataModalProps = {
  open: boolean;
  payload: unknown;
  onClose: () => void;
};

import { sanitizeCreatorIdentifiers } from '../../utils/sanitize-json';

function stripInternalFhirKeys(payload: unknown): unknown {
  if (!payload || typeof payload !== 'object') return payload;
  if (Array.isArray(payload)) return payload.map(sanitizeCreatorIdentifiers);

  const obj = payload as Record<string, unknown>;
  // Keep UI-only helper fields out of “raw JSON”.
  const rest: Record<string, unknown> = { ...obj };
  delete (rest as any).__relatedMedicationResources;
  delete (rest as any).__soapSortOrder;
  delete (rest as any).__soapBundleIndex;

  return sanitizeCreatorIdentifiers(rest);
}

export function ResourceFullDataModal({ open, payload, onClose }: ResourceFullDataModalProps) {
  const t = useLabels();
  const [tab, setTab] = useState<'raw' | 'history'>('raw');
  const [copied, setCopied] = useState(false);

  const sanitized = useMemo(() => stripInternalFhirKeys(payload), [payload]);

  const jsonString = useMemo(() => {
    try {
      return sanitized != null ? JSON.stringify(sanitized, null, 2) : '';
    } catch {
      return 'Failed to stringify payload';
    }
  }, [sanitized]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { height: '80vh' } }}
    >
      <DialogTitle>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}
        >
          <Typography variant="h6">{t('emr.dialogs.fullData', 'Full Data')}</Typography>
          <Box>
            <Button size="small" variant="outlined" onClick={handleCopy} disabled={!jsonString}>
              {copied ? t('common.copied', 'Copied') : t('emr.dialogs.copyJson', 'Copy JSON')}
            </Button>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v as 'raw' | 'history')}
          variant="fullWidth"
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab value="raw" label={t('emr.dialogs.rawJson', 'Raw JSON')} />
          <Tab
            value="history"
            label={t('emr.dialogs.historyDiffPhase2', 'History / Diff (Phase 2)')}
            disabled
          />
        </Tabs>

        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {tab === 'raw' && (
            <Paper
              sx={{
                p: 2,
                bgcolor: 'background.default',
                overflow: 'auto',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box
                component="pre"
                sx={{
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontSize: '0.8rem',
                  margin: 0,
                }}
              >
                {jsonString || t('common.noData', 'No data')}
              </Box>
            </Paper>
          )}

          {tab === 'history' && (
            <Typography variant="body2" color="text.secondary">
              {t(
                'emr.dialogs.historyDiffPhase2Message',
                'History / Diff will be implemented in Phase 2.'
              )}
            </Typography>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>{t('common.close', 'Close')}</Button>
      </DialogActions>
    </Dialog>
  );
}
