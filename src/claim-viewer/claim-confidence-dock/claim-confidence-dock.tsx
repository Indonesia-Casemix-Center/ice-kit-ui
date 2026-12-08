import { useRef, useState, useLayoutEffect } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { useLabels } from '~/provider/ice-kit-provider';
import { Icon, softSx, iceShadow, neutralBg } from '~/ui';

import type { ConfidenceDimension, ConfidenceEvaluationResult } from './use-claim-confidence';

type Props = {
  result: ConfidenceEvaluationResult;
  loading?: boolean;
};

const CONFIDENCE_DOCK_GAP_PX = 12;

export function ClaimConfidenceDock({ result, loading = false }: Props) {
  const t = useLabels();
  const [expanded, setExpanded] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (!dock || loading) {
      document.documentElement.style.removeProperty('--confidence-dock-clearance');
      return undefined;
    }

    const publishClearance = () => {
      const { top } = dock.getBoundingClientRect();
      const clearance = Math.ceil(window.innerHeight - top + CONFIDENCE_DOCK_GAP_PX);
      const maxClearance = Math.max(24, window.innerHeight - 80);
      document.documentElement.style.setProperty(
        '--confidence-dock-clearance',
        `${Math.min(clearance, maxClearance)}px`
      );
    };

    publishClearance();
    const observer = new ResizeObserver(publishClearance);
    observer.observe(dock);
    window.addEventListener('resize', publishClearance);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', publishClearance);
      document.documentElement.style.removeProperty('--confidence-dock-clearance');
    };
  }, [loading, minimized, expanded]);

  const {
    overallPercentage,
    overallPassed,
    overallTotal,
    overallStatus,
    diagnosisFull,
    dimensions,
  } = result;

  // Mapping status to colors
  const statusColor =
    !diagnosisFull || overallStatus === 'error'
      ? 'error'
      : overallStatus === 'warning'
        ? 'warning'
        : 'success';

  const statusLabel = !diagnosisFull
    ? t('claim.dock.statusFollowUpDiag', 'Saran: Perlu Tindak Lanjut (Diagnosis < 100%)')
    : overallStatus === 'success'
      ? t('claim.dock.statusAppropriate', 'Saran: Sesuai')
      : overallStatus === 'warning'
        ? t('claim.dock.statusReview', 'Saran: Perlu Ditinjau')
        : t('claim.dock.statusFollowUpRepair', 'Saran: Perlu Tindak Lanjut / Perlu Perbaikan');

  if (loading) {
    return null;
  }

  // If completely minimized, show floating round pill button
  if (minimized) {
    return (
      <Box
        ref={dockRef}
        sx={{
          position: 'fixed',
          bottom: { xs: 16, sm: 24 },
          right: { xs: 16, sm: 24 },
          zIndex: 1100,
        }}
      >
        <Tooltip
          title={`${t('claim.dock.confidenceLevelTooltip', 'Tingkat Keyakinan Klaim')}: ${overallPercentage}% (${overallPassed}/${overallTotal} ${t('claim.dock.fulfilled', 'Terpenuhi')})`}
          arrow
        >
          <IconButton
            onClick={() => setMinimized(false)}
            sx={{
              bgcolor: 'background.paper',
              border: 1,
              borderColor: `${statusColor}.main`,
              boxShadow: (theme) => iceShadow(theme, 'md'),
              p: 1.25,
              '&:hover': { bgcolor: 'background.paper' },
            }}
          >
            <Icon
              icon={
                overallStatus === 'success'
                  ? 'solar:verified-check-bold'
                  : overallStatus === 'warning'
                    ? 'solar:danger-triangle-bold'
                    : 'solar:close-circle-bold'
              }
              width={26}
              sx={{ color: `${statusColor}.main` }}
            />
          </IconButton>
        </Tooltip>
      </Box>
    );
  }

  return (
    <Paper
      ref={dockRef}
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: { xs: 16, sm: 24 },
        right: { xs: 16, sm: 24 },
        zIndex: 1100,
        width: { xs: 'calc(100% - 32px)', sm: expanded ? 420 : 340 },
        maxWidth: 440,
        borderRadius: 2,
        overflow: 'hidden',
        border: 1,
        borderColor: `${statusColor}.light`,
        boxShadow: (theme) => iceShadow(theme, 'lg'),
        transition: (theme) =>
          theme.transitions.create(['width', 'max-height'], {
            duration: theme.transitions.duration.shorter,
          }),
      }}
    >
      {/* Dock Bar / Header */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          px: 1.75,
          py: 1.25,
          cursor: 'pointer',
          bgcolor: neutralBg,
          userSelect: 'none',
        }}
        onClick={() => setExpanded((v) => !v)}
      >
        <Icon
          icon={
            overallStatus === 'success'
              ? 'solar:verified-check-bold'
              : overallStatus === 'warning'
                ? 'solar:danger-triangle-bold'
                : 'solar:close-circle-bold'
          }
          width={24}
          sx={{ color: `${statusColor}.main`, flexShrink: 0 }}
        />

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
              {t('claim.dock.confidenceLevel', 'Confidence Level')}: {overallPercentage}%
            </Typography>
            <Chip
              size="small"
              color={statusColor}
              variant="filled"
              label={statusLabel}
              sx={[softSx(statusColor), { height: 22, fontSize: '0.72rem', fontWeight: 600 }]}
            />
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
            <LinearProgress
              variant="determinate"
              value={overallPercentage}
              color={statusColor}
              sx={{ flex: 1, height: 6, borderRadius: 1 }}
            />
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {overallPassed}/{overallTotal}
            </Typography>
          </Stack>
        </Box>

        <IconButton
          size="small"
          aria-label={
            expanded
              ? t('claim.dock.collapse', 'Ciutkan panel')
              : t('claim.dock.expand', 'Perluas detail evaluasi')
          }
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
          sx={{ color: 'text.secondary' }}
        >
          <Icon icon={expanded ? 'eva:arrow-downward-fill' : 'eva:arrow-upward-fill'} width={18} />
        </IconButton>

        <IconButton
          size="small"
          aria-label={t('claim.dock.hide', 'Sembunyikan panel')}
          onClick={(e) => {
            e.stopPropagation();
            setMinimized(true);
          }}
          sx={{ color: 'text.secondary' }}
        >
          <Icon icon="eva:close-fill" width={18} />
        </IconButton>
      </Stack>

      {/* Expanded Details List */}
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Divider />
        <Box
          sx={{
            maxHeight: 380,
            overflowY: 'auto',
            p: 1.5,
            bgcolor: 'background.paper',
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
            {t(
              'claim.dock.selfMatchingIntro',
              'Hasil self matching data klaim terhadap bukti rekam medis FHIR:'
            )}
          </Typography>

          {!diagnosisFull && (
            <Box
              sx={{
                mb: 1.5,
                p: 1.25,
                borderRadius: 1,
                bgcolor: 'rgba(255, 86, 48, 0.08)',
                border: 1,
                borderColor: 'error.main',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
              }}
            >
              <Icon
                icon="solar:danger-triangle-bold"
                width={18}
                sx={{ color: 'error.main', flexShrink: 0, mt: 0.2 }}
              />
              <Typography
                variant="caption"
                sx={{ color: 'error.dark', fontWeight: 600, lineHeight: 1.4 }}
              >
                {t(
                  'claim.dock.diagnosisWarning',
                  'Diagnosis klaim belum 100% terkonfirmasi di Condition FHIR. Seluruh kode diagnosis klaim disarankan sesuai bukti rekam medis.'
                )}
              </Typography>
            </Box>
          )}

          <Stack spacing={1.25}>
            {dimensions
              .filter((dim: ConfidenceDimension) => dim.status !== 'na')
              .map((dim: ConfidenceDimension) => {
                const dimColor =
                  dim.status === 'ok'
                    ? 'success'
                    : dim.status === 'warn'
                      ? 'warning'
                      : dim.status === 'fail'
                        ? 'error'
                        : 'default';

                return (
                  <Box
                    key={dim.id}
                    sx={{
                      p: 1.25,
                      borderRadius: 1.25,
                      bgcolor: (theme) =>
                        dim.status === 'ok'
                          ? 'rgba(34, 197, 94, 0.05)'
                          : dim.status === 'warn'
                            ? 'rgba(255, 171, 0, 0.06)'
                            : dim.status === 'fail'
                              ? 'rgba(255, 86, 48, 0.06)'
                              : neutralBg(theme),
                      border: 1,
                      borderColor: (theme) =>
                        dim.status === 'ok'
                          ? 'rgba(34, 197, 94, 0.2)'
                          : dim.status === 'warn'
                            ? 'rgba(255, 171, 0, 0.25)'
                            : dim.status === 'fail'
                              ? 'rgba(255, 86, 48, 0.25)'
                              : 'divider',
                    }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={0.75}
                        sx={{ minWidth: 0 }}
                      >
                        <Icon
                          icon={
                            dim.status === 'ok'
                              ? 'solar:check-circle-bold'
                              : dim.status === 'warn'
                                ? 'solar:danger-triangle-bold'
                                : dim.status === 'fail'
                                  ? 'solar:close-circle-bold'
                                  : 'solar:info-circle-bold'
                          }
                          width={16}
                          sx={{ color: `${dimColor}.main`, flexShrink: 0 }}
                        />
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, fontSize: '0.8rem', lineHeight: 1.2 }}
                        >
                          {dim.label}
                        </Typography>
                      </Stack>

                      <Chip
                        size="small"
                        label={
                          dim.status === 'na'
                            ? 'N/A'
                            : `${dim.numerator}/${dim.denominator} (${dim.percentage}%)${dim.isOptional ? ' • Opsional' : ''}`
                        }
                        color={dimColor}
                        variant="filled"
                        sx={[
                          softSx(dimColor),
                          { height: 20, fontSize: '0.68rem', fontWeight: 700, flexShrink: 0 },
                        ]}
                      />
                    </Stack>

                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        display: 'block',
                        mt: 0.5,
                        fontSize: '0.74rem',
                      }}
                    >
                      {dim.summary}
                    </Typography>

                    {dim.details && dim.details.length > 0 && (
                      <Stack spacing={0.25} sx={{ mt: 0.75, pl: 0.5 }}>
                        {dim.details.map((detail, idx) => (
                          <Typography
                            key={idx}
                            variant="caption"
                            sx={{
                              color: 'text.primary',
                              fontSize: '0.7rem',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            • {detail}
                          </Typography>
                        ))}
                      </Stack>
                    )}
                  </Box>
                );
              })}
          </Stack>
        </Box>
      </Collapse>
    </Paper>
  );
}
