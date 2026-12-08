import type { IceClient } from '~/provider/types';

import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Radio from '@mui/material/Radio';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';
import CircularProgress from '@mui/material/CircularProgress';

import { Tag, Icon } from '~/ui';
import { fDateTime } from '~/shared/format-time';
import { useLabels, useIceClient } from '~/provider/ice-kit-provider';

import { TteStatusLabel } from './tte-status-label';
import { useHistoryVersionTte } from '../hooks/use-history-version-tte';
import { extractResourceVersionId } from '../../utils/provenance-helpers';
import { type DiffVersionMeta, ResourceHistoryDiffModal } from './resource-history-diff-modal';
import { type FhirHistoryEntry, useFhirResourceHistory } from '../hooks/use-fhir-resource-history';

import type { ResourceHistoryContext } from '../hooks/use-resource-history-panel';

const HISTORY_DATE_FORMAT = 'DD MMM YYYY HH:mm';

type ResourceHistoryPanelProps = {
  resourceType: string | null;
  resourceId: string | null;
  sourcePayload: unknown | null;
  context: ResourceHistoryContext;
  selectedVersionId: string | null;
  onSelectVersion: (versionId: string, resource: unknown) => void;
  onClose: () => void;
  onOpenRaw: (payload: unknown) => void;
};

function truncateId(value: string, maxLength = 12): string {
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength)}…`;
}

async function resolveEntryResource(
  client: IceClient,
  entry: FhirHistoryEntry,
  resourceType: string,
  resourceId: string
): Promise<unknown> {
  if (entry.resource != null) {
    return entry.resource;
  }
  return client.getFhirResourceVersion(resourceType, resourceId, entry.versionId);
}

export function ResourceHistoryPanel({
  resourceType,
  resourceId,
  sourcePayload,
  context: _context,
  selectedVersionId,
  onSelectVersion,
  onClose,
  onOpenRaw,
}: ResourceHistoryPanelProps) {
  const client = useIceClient();
  const t = useLabels();
  const currentVersionId = extractResourceVersionId(sourcePayload);

  const {
    entries,
    total,
    isLoading,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useFhirResourceHistory(resourceType, resourceId, {
    enabled: Boolean(resourceType && resourceId),
    currentVersionId,
  });

  const versionIds = useMemo(() => entries.map((entry) => entry.versionId), [entries]);
  const { signedByVersionId } = useHistoryVersionTte(resourceType, resourceId, {
    enabled: Boolean(resourceType && resourceId) && !isLoading && entries.length > 0,
    versionIds,
  });

  const [compareMode, setCompareMode] = useState(false);
  const [compareA, setCompareA] = useState<string | null>(null);
  const [compareB, setCompareB] = useState<string | null>(null);
  const [diffOpen, setDiffOpen] = useState(false);
  const [diffA, setDiffA] = useState<DiffVersionMeta | null>(null);
  const [diffB, setDiffB] = useState<DiffVersionMeta | null>(null);
  const [diffLoading, setDiffLoading] = useState(false);
  const [diffError, setDiffError] = useState<string | null>(null);

  const errorMessage = error instanceof Error ? error.message : error ? String(error) : null;

  const canCompare = entries.length >= 2;

  const enterCompareMode = useCallback(() => {
    if (entries.length < 2) {
      return;
    }
    setCompareMode(true);
    setCompareA(entries[0].versionId);
    setCompareB(entries[1].versionId);
    setDiffError(null);
  }, [entries]);

  const exitCompareMode = useCallback(() => {
    setCompareMode(false);
    setCompareA(null);
    setCompareB(null);
    setDiffError(null);
  }, []);

  const openDiff = useCallback(async () => {
    if (!resourceType || !resourceId || !compareA || !compareB || compareA === compareB) {
      return;
    }

    const entryA = entries.find((e) => e.versionId === compareA);
    const entryB = entries.find((e) => e.versionId === compareB);
    if (!entryA || !entryB) {
      return;
    }

    setDiffLoading(true);
    setDiffError(null);
    try {
      const [resourceA, resourceB] = await Promise.all([
        resolveEntryResource(client, entryA, resourceType, resourceId),
        resolveEntryResource(client, entryB, resourceType, resourceId),
      ]);

      setDiffA({
        versionId: entryA.versionId,
        lastUpdated: entryA.lastUpdated,
        resource: resourceA,
      });
      setDiffB({
        versionId: entryB.versionId,
        lastUpdated: entryB.lastUpdated,
        resource: resourceB,
      });
      setDiffOpen(true);
    } catch (err) {
      setDiffError(err instanceof Error ? err.message : String(err));
    } finally {
      setDiffLoading(false);
    }
  }, [compareA, compareB, entries, resourceId, resourceType]);

  return (
    <>
      <Paper
        sx={{
          width: 320,
          flexShrink: 0,
          position: 'sticky',
          top: 100,
          marginLeft: 1,
          maxHeight: 'calc(100vh - 140px)',
          overflowY: 'auto',
          p: 1.5,
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 1,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap>
              {resourceType
                ? `${resourceType} ${t('emr.dialogs.historySuffix', 'History')}`
                : t('emr.dialogs.resourceHistory', 'Resource History')}
            </Typography>
            {resourceId && (
              <Typography variant="caption" color="text.secondary" noWrap component="div">
                {truncateId(resourceId, 20)}
              </Typography>
            )}
          </Box>
          <IconButton
            size="small"
            aria-label={t('emr.dialogs.closeHistoryPanel', 'close history panel')}
            onClick={onClose}
          >
            <Icon icon="mingcute:close-line" width={18} />
          </IconButton>
        </Box>

        <Divider />

        {!isLoading && !errorMessage && entries.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {!compareMode ? (
              <Button
                size="small"
                variant="outlined"
                startIcon={<Icon icon="solar:transfer-horizontal-bold-duotone" width={16} />}
                disabled={!canCompare}
                onClick={enterCompareMode}
              >
                {t('emr.dialogs.compare', 'Bandingkan')}
              </Button>
            ) : (
              <>
                <Button
                  size="small"
                  variant="contained"
                  disabled={!compareA || !compareB || compareA === compareB || diffLoading}
                  onClick={() => void openDiff()}
                  startIcon={
                    diffLoading ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <Icon icon="solar:transfer-horizontal-bold-duotone" width={16} />
                    )
                  }
                >
                  {t('emr.dialogs.viewDiff', 'Lihat Diff')}
                </Button>
                <Button size="small" variant="text" onClick={exitCompareMode}>
                  {t('emr.dialogs.cancel', 'Batal')}
                </Button>
              </>
            )}
          </Box>
        )}

        {diffError && (
          <Alert severity="error" onClose={() => setDiffError(null)}>
            {diffError}
          </Alert>
        )}

        {compareMode && (
          <Typography variant="caption" color="text.secondary">
            {t('emr.dialogs.selectVersionsToCompare', 'Pilih versi A dan B untuk dibandingkan.')}
          </Typography>
        )}

        {isLoading && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              py: 3,
              justifyContent: 'center',
            }}
          >
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              {t('emr.dialogs.loadingHistory', 'Memuat riwayat...')}
            </Typography>
          </Box>
        )}

        {!isLoading && errorMessage && (
          <Alert
            severity="error"
            action={
              <IconButton
                size="small"
                aria-label={t('emr.dialogs.retryHistoryFetch', 'retry history fetch')}
                onClick={() => void refetch()}
              >
                <Icon icon="solar:restart-bold" width={18} />
              </IconButton>
            }
          >
            {errorMessage}
          </Alert>
        )}

        {!isLoading && !errorMessage && entries.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
            {t('emr.dialogs.noVersionHistory', 'Tidak ada riwayat versi')}
          </Typography>
        )}

        {!isLoading && !errorMessage && entries.length > 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {entries.map((entry) => {
              const isSelected = selectedVersionId === entry.versionId;
              const isSigned = signedByVersionId.get(entry.versionId) === true;

              return (
                <ListItemButton
                  key={entry.versionId}
                  selected={!compareMode && isSelected}
                  onClick={() => {
                    if (compareMode) {
                      return;
                    }
                    onSelectVersion(entry.versionId, entry.resource);
                  }}
                  sx={{
                    borderRadius: 1,
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 0.5,
                    py: 1,
                  }}
                >
                  {compareMode && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                        <Typography variant="caption" color="text.secondary">
                          A
                        </Typography>
                        <Radio
                          size="small"
                          checked={compareA === entry.versionId}
                          onChange={() => {
                            setCompareA(entry.versionId);
                            if (compareB === entry.versionId) {
                              setCompareB(null);
                            }
                          }}
                          inputProps={{
                            'aria-label': `${t('emr.dialogs.selectVersionA', 'Select version A')} ${entry.versionId}`,
                          }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                        <Typography variant="caption" color="text.secondary">
                          B
                        </Typography>
                        <Radio
                          size="small"
                          checked={compareB === entry.versionId}
                          onChange={() => {
                            setCompareB(entry.versionId);
                            if (compareA === entry.versionId) {
                              setCompareA(null);
                            }
                          }}
                          inputProps={{
                            'aria-label': `${t('emr.dialogs.selectVersionB', 'Select version B')} ${entry.versionId}`,
                          }}
                        />
                      </Box>
                    </Box>
                  )}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      width: '100%',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Typography
                      variant="caption"
                      component="div"
                      sx={{ fontFamily: 'monospace', flex: 1, minWidth: 0 }}
                      noWrap
                    >
                      {truncateId(entry.versionId, 24)}
                    </Typography>
                    {entry.isCurrent && (
                      <Tag color="default" variant="soft" sx={{ flexShrink: 0 }}>
                        {t('emr.dialogs.currentVersion', 'Current')}
                      </Tag>
                    )}
                    {isSigned && (
                      <Box sx={{ flexShrink: 0 }}>
                        <TteStatusLabel status="signed" />
                      </Box>
                    )}
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {fDateTime(entry.lastUpdated, HISTORY_DATE_FORMAT)}
                  </Typography>
                </ListItemButton>
              );
            })}
          </Box>
        )}

        {!isLoading && !errorMessage && entries.length > 0 && (
          <>
            <Divider />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {total ?? entries.length} {t('emr.dialogs.versionsCount', 'versi')}
                {total != null && entries.length < total
                  ? ` (${t('emr.dialogs.loadedCount', 'dimuat')} ${entries.length})`
                  : ''}
              </Typography>
              {hasNextPage && (
                <Button
                  size="small"
                  variant="outlined"
                  disabled={isFetchingNextPage}
                  onClick={() => void fetchNextPage()}
                  startIcon={
                    isFetchingNextPage ? (
                      <CircularProgress size={14} />
                    ) : (
                      <Icon icon="eva:arrow-downward-fill" width={16} />
                    )
                  }
                >
                  {t('emr.dialogs.loadMore', 'Muat lebih banyak')}
                </Button>
              )}
            </Box>
          </>
        )}
      </Paper>

      <ResourceHistoryDiffModal
        open={diffOpen}
        versionA={diffA}
        versionB={diffB}
        onClose={() => setDiffOpen(false)}
        onOpenRaw={onOpenRaw}
      />
    </>
  );
}
