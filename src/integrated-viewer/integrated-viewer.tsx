import {
  lazy,
  useRef,
  useMemo,
  useState,
  Activity,
  Suspense,
  useEffect,
  useCallback,
  type RefObject,
  type MouseEvent as ReactMouseEvent,
} from 'react';

import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';
import CircularProgress from '@mui/material/CircularProgress';

import { getActiveLocale } from '~/shared/locale';
import { Icon, tone, iceShadow, neutralBg, Breadcrumbs } from '~/ui';
import { useLabels, useOptionalIceKit } from '~/provider/ice-kit-provider';

import { EmrDetail } from './emr-detail/emr-detail';
import ClaimViewer from '../claim-viewer/claim-viewer';

const DicomViewer = lazy(() =>
  import('./emr-detail/components/dicom-viewer').then((m) => ({ default: m.DicomViewer }))
);
import EvidenceDrawer from './emr-detail/components/evidence-drawer';
import { buildEncounterGroupLabel } from './utils/encounter-group-label';
import { useSyncTteSigningCart } from './hooks/use-sync-tte-signing-cart';
import { ResourceHistoryPanel } from './emr-detail/components/resource-history-panel';
import { useClaimConfidence, ClaimConfidenceDock } from '../claim-viewer/claim-confidence-dock';
import { isCostDomainActiveId, getEncounterCostPanelId } from './cost-detail/cost-detail-utils';
import { HistoricalResourceCardView } from './emr-detail/components/historical-resource-card-view';
import { SignatureVerificationDialog } from './emr-detail/components/signature-verification-dialog';
import {
  EncounterCostDetail,
  type EncounterCostDetailHandle,
} from './cost-detail/encounter-cost-detail';
import {
  EncounterEverythingProvider,
  useEncounterEverythingContext,
} from './contexts/integrated-viewer-context';
import {
  useEncounterData,
  type ClaimDetail,
  type FetchClaimStrategy,
  type UseEncounterDataOptions,
  type EncounterEverythingBundle,
} from './hooks/use-encounter-data';
import {
  srIsImaging,
  isEnteredInError,
  getResourcesByType,
  mapServiceRequests,
  isEmergencyEncounter,
  isInpatientEncounter,
  getCodeableConceptDisplay,
  sanitizeCreatorIdentifiers,
  extractCoverageEligibilityResponse,
} from './utils';

const EMR_ACTIONS_MENU_ID = 'integrated-viewer-emr-actions-menu';

const EMR_ACTIONS_MENU_ITEM_SX = {
  pl: 2,
  pr: 0.5,
  '& .MuiListItemText-root': {
    flex: '1 1 auto',
    my: 0,
    pr: 2,
  },
  '& .MuiListItemIcon-root': {
    minWidth: 'unset',
    flexShrink: 0,
    justifyContent: 'flex-end',
    mr: 1,
  },
};

function sanitizeFilenameSegment(value: string): string {
  const trimmed = value.trim();
  const safe = trimmed.replace(/[/\\?%*:|"<>]/g, '_');
  return safe.length > 0 ? safe : 'bundle';
}

function mapEncounterClass(encClass: string): string {
  const normalized = encClass.trim().toUpperCase();
  if (normalized.includes('EMER') || normalized.includes('GAWAT DARURAT')) {
    return 'Gawat Darurat';
  }
  if (
    normalized.includes('IMP') ||
    normalized.includes('INPATIENT') ||
    normalized.includes('RAWAT INAP')
  ) {
    return 'Rawat Inap';
  }
  if (
    normalized.includes('AMB') ||
    normalized.includes('AMBULATORY') ||
    normalized.includes('RAWAT JALAN')
  ) {
    return 'Rawat Jalan';
  }
  if (
    normalized.includes('OBSENC') ||
    normalized.includes('OBSERVATION') ||
    normalized.includes('OBSERVASI')
  ) {
    return 'Observasi';
  }
  return encClass;
}

const RESUME_TITLE_BY_COMPOSITION_TYPE: Record<string, string> = {
  '97663-9': 'Resume Medis IGD',
  '75500-9': 'Resume Triage',
  '34105-7': 'Resume Medis Rawat Inap',
  '88645-7': 'Resume Medis Rawat Jalan',
  '11504-8': 'Laporan Operasi',
  '28570-0': 'Laporan Tindakan',
  '84062-9': 'Laporan Anestesi',
  '57057-2': 'Laporan Persalinan',
};

type BreadcrumbLink = {
  name: string;
  label?: string;
  href?: string;
};

type BreadcrumbConfig = {
  heading: string;
  links: BreadcrumbLink[];
  backHref?: string;
  onBack?: () => void;
};

type IntegratedViewerProps = {
  /** Claim loader. Optional when `encounterIds` is given (claim-less mode). */
  fetchStrategy?: FetchClaimStrategy;
  /** Claim-less mode: render these encounters from their bundles only. Implies `hideClaimSection`. */
  encounterIds?: string[];
  breadcrumbConfig: BreadcrumbConfig;
  /** Stable id (e.g. SEP + facility) so encounters are not refetched on parent re-renders; enables session cache across reload. */
  fetchKey?: string;
  /** Fired when claim detail is applied, including a session cache restore that skips `fetchStrategy`. */
  onClaimLoaded?: (claim: ClaimDetail | null) => void;
  hideClaimSection?: boolean;
  filterConfig?: {
    filterClinicalImpression?: boolean;
  };
  fetchEncounterBundles?: UseEncounterDataOptions['fetchEncounterBundles'];
  onLoadError?: UseEncounterDataOptions['onLoadError'];
};

type IntegratedViewerEmrActionsMenuProps = {
  dataLoading: boolean;
  claimSep: string | undefined;
  encounterEverythingsRef: RefObject<EncounterEverythingBundle[]>;
  onRefreshEncounters: () => Promise<void>;
};

/** Local menu state so open/close does not re-render `EmrDetail` (heavy tree). */
function IntegratedViewerEmrActionsMenu({
  dataLoading,
  claimSep,
  encounterEverythingsRef,
  onRefreshEncounters,
}: IntegratedViewerEmrActionsMenuProps) {
  const t = useLabels();
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(menuAnchor);

  const handleCloseMenu = useCallback(() => {
    setMenuAnchor(null);
  }, []);

  const handleOpenMenu = useCallback((event: ReactMouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  }, []);

  const handleRefreshEncountersClick = useCallback(() => {
    handleCloseMenu();
    void onRefreshEncounters();
  }, [handleCloseMenu, onRefreshEncounters]);

  const handleDownloadEncounterBundles = useCallback(() => {
    handleCloseMenu();
    const sep = claimSep ? sanitizeFilenameSegment(claimSep) : 'bundle';
    const sanitized = sanitizeCreatorIdentifiers(encounterEverythingsRef.current);
    const blob = new Blob([JSON.stringify(sanitized, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `encounter-everything-bundles-${sep}.json`;
    anchor.rel = 'noopener';
    anchor.click();
    URL.revokeObjectURL(url);
  }, [claimSep, encounterEverythingsRef, handleCloseMenu]);

  return (
    <>
      <IconButton
        id="integrated-viewer-emr-actions-button"
        size="small"
        aria-label={t('viewer.emrActionsAriaLabel', 'Dokumen Klaim Elektronik actions')}
        aria-controls={menuOpen ? EMR_ACTIONS_MENU_ID : undefined}
        aria-expanded={menuOpen ? 'true' : undefined}
        aria-haspopup="true"
        onClick={handleOpenMenu}
        sx={{
          position: 'absolute',
          right: 24,
          top: '25%',
        }}
      >
        <Icon icon="eva:more-horizontal-fill" width={20} height={20} />
      </IconButton>
      <Menu
        id={EMR_ACTIONS_MENU_ID}
        anchorEl={menuAnchor}
        open={menuOpen}
        onClose={handleCloseMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          list: { dense: true, 'aria-labelledby': 'integrated-viewer-emr-actions-button' },
          transition: { timeout: 0 },
        }}
      >
        <MenuItem
          disabled={dataLoading}
          onClick={handleRefreshEncountersClick}
          sx={EMR_ACTIONS_MENU_ITEM_SX}
        >
          <ListItemText primary={t('viewer.refresh', 'Refresh')} />
          <ListItemIcon>
            <Icon icon="solar:restart-linear" width={20} />
          </ListItemIcon>
        </MenuItem>
        <MenuItem onClick={handleDownloadEncounterBundles} sx={EMR_ACTIONS_MENU_ITEM_SX}>
          <ListItemText primary={t('viewer.downloadBundle', 'Download Bundle')} />
          <ListItemIcon>
            <Icon icon="solar:download-linear" width={20} />
          </ListItemIcon>
        </MenuItem>
      </Menu>
    </>
  );
}

// Wrapper that has access to both data and context
function IntegratedViewerWithData({
  data,
  breadcrumbConfig,
  hideClaimSection = false,
  filterConfig,
}: {
  data: ReturnType<typeof useEncounterData>;
  breadcrumbConfig: BreadcrumbConfig;
  hideClaimSection?: boolean;
  filterConfig?: IntegratedViewerProps['filterConfig'];
}) {
  const t = useLabels();
  const {
    dicomViewer,
    imagingStudyCache,
    signatureVerification,
    evidenceDrawer,
    resourceHistoryPanel,
  } = useEncounterEverythingContext();

  const { state: historyPanel, closeHistory, selectVersion, clearSelection } = resourceHistoryPanel;

  const refetchEncountersRef = useRef(data.refetch);
  refetchEncountersRef.current = data.refetch;

  const encounterEverythingsRef = useRef(data.encounterEverythings);
  encounterEverythingsRef.current = data.encounterEverythings;

  const [isRefreshingEncounters, setIsRefreshingEncounters] = useState(false);
  const dataBusy = data.loading || isRefreshingEncounters;

  useSyncTteSigningCart(data.encounterEverythings);

  const confidenceResult = useClaimConfidence(data.claimDetail, data.encounterEverythings);

  const onConfidenceComputed = useOptionalIceKit()?.onConfidenceComputed;
  useEffect(() => {
    const sep = (data.claimDetail as any)?.no_sep || data.claimDetail?.sep;
    if (!onConfidenceComputed || dataBusy || !sep || confidenceResult.overallTotal === 0) return;
    onConfidenceComputed(sep, {
      percentage: confidenceResult.overallPercentage,
      passed: confidenceResult.overallPassed,
      total: confidenceResult.overallTotal,
      status: confidenceResult.overallStatus,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    dataBusy,
    data.claimDetail?.sep,
    confidenceResult.overallPercentage,
    confidenceResult.overallPassed,
    confidenceResult.overallTotal,
    confidenceResult.overallStatus,
  ]);

  const sortedEncounters = useMemo(() => {
    if (!data.encounterEverythings) return [];
    return [...data.encounterEverythings].sort((a: any, b: any) => {
      const getEncDate = (enc: any) => {
        const bundleEntries = Array.isArray(enc.entry) ? enc.entry : [];
        const entries = bundleEntries.map((e: any) => e.resource || e);
        const encounterResource =
          entries.find((r: any) => r && r.resourceType === 'Encounter') || enc;
        return encounterResource?.period?.start
          ? new Date(encounterResource.period.start).getTime()
          : 0;
      };
      return getEncDate(b) - getEncDate(a);
    });
  }, [data.encounterEverythings]);

  const handleRefreshEncounters = useCallback(async () => {
    setIsRefreshingEncounters(true);
    try {
      await refetchEncountersRef.current({ silent: true });
    } finally {
      setIsRefreshingEncounters(false);
    }
  }, []);

  // Auto-load imaging studies when encounters change
  useEffect(() => {
    if (!data.encounterEverythings || data.encounterEverythings.length === 0) return undefined;
    if (dataBusy) return undefined; // Don't load if still fetching or refreshing encounters

    // Extract loadStudiesAndRelatedDataForSR function to avoid dependency on entire cache object
    const { loadStudiesAndRelatedDataForSR } = imagingStudyCache;
    const timers: ReturnType<typeof setTimeout>[] = [];

    data.encounterEverythings.forEach((enc: any, encIndex: number) => {
      const bundleEntries = Array.isArray(enc.entry) ? enc.entry : [];
      const entries = bundleEntries.map((e: any) => e.resource || e);
      const encounterResource =
        entries.find((r: any) => r && r.resourceType === 'Encounter') || enc;
      const encounterKey = encounterResource?.id || `enc-${encIndex}`;
      const srs = mapServiceRequests(entries);

      // Determine patient id for queries
      let patientId = '';
      const patientResources = entries.filter((r: any) => r && r.resourceType === 'Patient');
      if (patientResources.length > 0) {
        patientId = patientResources[0].id || patientResources[0].resource?.id || '';
      } else {
        const encounterRes = entries.find((r: any) => r && r.resourceType === 'Encounter') || enc;
        const subRef =
          encounterRes?.subject?.reference || encounterRes?.resource?.subject?.reference || '';
        if (subRef && typeof subRef === 'string') {
          patientId = subRef.split('/').pop() || '';
        }
      }

      // Filter imaging SRs
      const imagingSRs = srs.filter((sr: any) => srIsImaging(sr));

      // Automatically load for each imaging SR (stagger)
      // The cache hook will prevent duplicate API calls for the same ACSN identifier
      imagingSRs.forEach((sr: any, i: number) => {
        timers.push(
          setTimeout(
            () => {
              void loadStudiesAndRelatedDataForSR(sr, encounterKey, patientId);
            },
            i * 200 + encIndex * 200
          )
        );
      });
    });

    // Re-runs when a different claim's bundles arrive; the cache dedupes by ACSN identifier.
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.encounterEverythings, dataBusy]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [expandCostEncounterIdx, setExpandCostEncounterIdx] = useState<number | null>(null);
  const costDetailRef = useRef<EncounterCostDetailHandle | null>(null);

  useEffect(() => {
    const idsToWatch: string[] = [];
    if (data.claimDetail && !hideClaimSection) {
      idsToWatch.push('klaim-section', 'claim-kunjungan', 'claim-inacbg', 'claim-billing');
    }
    if (
      data.claimDetail?.sep ||
      sortedEncounters.some((enc: any) => extractCoverageEligibilityResponse(enc))
    ) {
      idsToWatch.push('enc-sep-section');
    }
    sortedEncounters.forEach((enc: any, encIdx: number) => {
      idsToWatch.push(`encounter-section-${encIdx}`);
      idsToWatch.push(`enc-detail-${encIdx}`);

      const encounterResource =
        (enc.entry || [])
          .map((e: any) => e.resource || e)
          .find((r: any) => r && r.resourceType === 'Encounter') || enc;
      if (isInpatientEncounter(encounterResource) || isEmergencyEncounter(encounterResource)) {
        idsToWatch.push(`enc-spri-${encIdx}`);
      }

      const compositions = getResourcesByType(enc, 'Composition');
      compositions.forEach((comp: any, compIdx: number) => {
        const compId = comp.id || `composition-${compIdx}`;
        idsToWatch.push(`enc-composition-${encIdx}-${compId}`);
      });

      idsToWatch.push(`enc-soap-${encIdx}`);
    });

    if (sortedEncounters.length > 0) {
      idsToWatch.push('cost-section', 'cost-summary');
      sortedEncounters.forEach((_enc: any, encIdx: number) => {
        idsToWatch.push(getEncounterCostPanelId(encIdx));
      });
    }

    const handleScroll = () => {
      const threshold = 120; // offset top threshold
      let currentActiveId: string | null = idsToWatch[0] || null;

      for (let i = 0; i < idsToWatch.length; i++) {
        const id = idsToWatch[i];
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold) {
            currentActiveId = id;
          }
        }
      }

      if (currentActiveId) {
        setActiveId(currentActiveId);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [data.claimDetail, hideClaimSection, sortedEncounters]);

  const handleOutlineClick = (targetId: string) => {
    const chargeMatch = /^enc-charge-items-(\d+)$/.exec(targetId);
    if (chargeMatch) {
      const encounterIdx = Number(chargeMatch[1]);
      costDetailRef.current?.expandEncounter(encounterIdx);
      setExpandCostEncounterIdx(encounterIdx);
    } else if (targetId === 'cost-section' || targetId === 'cost-summary') {
      // Keep cost parent highlight coherent when jumping to summary.
      setExpandCostEncounterIdx(null);
    }

    const scrollToTarget = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const headerOffset = 110; // offset for sticky top navbar + padding
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });
        setActiveId(targetId);
      }
    };

    // Allow accordion expand to commit before scrolling into view.
    if (chargeMatch) {
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToTarget);
      });
      return;
    }

    scrollToTarget();
  };

  return (
    <>
      <Breadcrumbs
        heading={breadcrumbConfig.heading}
        links={breadcrumbConfig.links}
        action={
          breadcrumbConfig.backHref ? (
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              startIcon={<Icon icon="eva:arrow-ios-back-fill" />}
              onClick={breadcrumbConfig.onBack}
              sx={{ alignSelf: 'flex-end', mb: '4px' }}
            >
              {t('common.back', 'Kembali')}
            </Button>
          ) : undefined
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Box
        sx={{
          display: 'flex',
          gap: sidebarOpen ? 3 : 0,
          alignItems: 'flex-start',
          width: '100%',
          position: 'relative',
        }}
      >
        {/* Toggle button when sidebar is collapsed */}
        {!sidebarOpen && (
          <Tooltip title={t('viewer.showOutline', 'Tampilkan outline')} placement="right">
            <IconButton
              onClick={() => setSidebarOpen(true)}
              sx={{
                position: 'sticky',
                top: 100,
                marginRight: 0.5,
                zIndex: 10,
                bgcolor: 'background.paper',
                boxShadow: (theme) => iceShadow(theme, 'md'),
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': { bgcolor: neutralBg },
              }}
            >
              <Icon icon="solar:double-alt-arrow-right-bold-duotone" />
            </IconButton>
          </Tooltip>
        )}

        {/* Sidebar Panel - Sticky Layout (does not overlap dashboard menu) */}
        {sidebarOpen && (
          <Paper
            sx={{
              width: 260,
              flexShrink: 0,
              position: 'sticky',
              top: 100,
              maxHeight: 'calc(100vh - 140px)',
              overflowY: 'auto',
              p: 1.5,
              borderRadius: 0,
              border: 'none',
              borderRight: '1px solid',
              borderColor: 'divider',
              bgcolor: 'transparent',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
            }}
          >
            {/* Sidebar Header */}
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 1 }}
            >
              <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: '500' }}
              >
                <Icon icon="solar:file-text-bold" width={18} color="text.secondary" />
                {data.claimDetail?.sep || t('viewer.defaultSep', 'No. SEP')}
              </Typography>
              <IconButton size="small" onClick={() => setSidebarOpen(false)}>
                <Icon
                  icon="solar:double-alt-arrow-right-bold-duotone"
                  sx={{ transform: 'rotate(180deg)' }}
                  width={18}
                />
              </IconButton>
            </Box>

            <Divider />

            {/* Document Tabs List & Nested Outlines (All rendered together like Google Docs) */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
              {/* Klaim Section Heading & Outline */}
              {!data.loading && data.claimDetail && !hideClaimSection && (
                <Box>
                  <ListItemButton
                    onClick={() => handleOutlineClick('klaim-section')}
                    sx={{
                      borderRadius: 1,
                      py: 0.5,
                      px: 1,
                      color: activeId === 'klaim-section' ? 'primary.main' : 'text.primary',
                      bgcolor:
                        activeId === 'klaim-section'
                          ? (theme) => alpha(theme.palette.primary.main, 0.08)
                          : 'transparent',
                      '&:hover': {
                        bgcolor: 'action.hover',
                      },
                    }}
                  >
                    <ListItemText
                      primary={
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{
                            fontWeight: 400,
                            color: activeId === 'klaim-section' ? 'primary.main' : 'text.primary',
                          }}
                        >
                          {t('viewer.claimDetail', 'Klaim Detail')}
                        </Typography>
                      }
                    />
                  </ListItemButton>

                  {/* Klaim Outline Sub-items */}
                  <Box
                    sx={{ pl: 2.5, mt: 0.25, display: 'flex', flexDirection: 'column', gap: 0.25 }}
                  >
                    <ListItemButton
                      onClick={() => handleOutlineClick('claim-kunjungan')}
                      sx={{
                        py: 0.25,
                        px: 1,
                        borderRadius: 1,
                        bgcolor:
                          activeId === 'claim-kunjungan'
                            ? (theme) => alpha(theme.palette.primary.main, 0.08)
                            : 'transparent',
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{
                              color:
                                activeId === 'claim-kunjungan' ? 'primary.main' : 'text.secondary',
                              fontWeight: 400,
                            }}
                          >
                            {t('viewer.visitInfo', 'Informasi Kunjungan')}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                    <ListItemButton
                      onClick={() => handleOutlineClick('claim-inacbg')}
                      sx={{
                        py: 0.25,
                        px: 1,
                        borderRadius: 1,
                        bgcolor:
                          activeId === 'claim-inacbg'
                            ? (theme) => alpha(theme.palette.primary.main, 0.08)
                            : 'transparent',
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{
                              color:
                                activeId === 'claim-inacbg' ? 'primary.main' : 'text.secondary',
                              fontWeight: 400,
                            }}
                          >
                            {t('viewer.inacbgDetail', 'Detail INACBG')}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                    <ListItemButton
                      onClick={() => handleOutlineClick('claim-billing')}
                      sx={{
                        py: 0.25,
                        px: 1,
                        borderRadius: 1,
                        bgcolor:
                          activeId === 'claim-billing'
                            ? (theme) => alpha(theme.palette.primary.main, 0.08)
                            : 'transparent',
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{
                              color:
                                activeId === 'claim-billing' ? 'primary.main' : 'text.secondary',
                              fontWeight: 400,
                            }}
                          >
                            {t('viewer.billing', 'Billing')}
                          </Typography>
                        }
                      />
                    </ListItemButton>
                  </Box>
                </Box>
              )}

              {dataBusy ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, px: 1, py: 0.5 }}>
                  {data.loading && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 0.5 }}>
                      <Skeleton variant="rounded" height={24} width="60%" />
                      <Skeleton variant="rounded" height={18} width="75%" sx={{ ml: 2 }} />
                      <Skeleton variant="rounded" height={18} width="65%" sx={{ ml: 2 }} />
                      <Skeleton variant="rounded" height={18} width="45%" sx={{ ml: 2 }} />
                    </Box>
                  )}
                  <Skeleton variant="rounded" height={24} width="80%" />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Skeleton variant="rounded" height={24} width="70%" />
                    <Skeleton variant="rounded" height={18} width="65%" sx={{ ml: 2 }} />
                    <Skeleton variant="rounded" height={18} width="75%" sx={{ ml: 2 }} />
                    <Skeleton variant="rounded" height={18} width="55%" sx={{ ml: 2 }} />
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Skeleton variant="rounded" height={24} width="75%" />
                    <Skeleton variant="rounded" height={18} width="60%" sx={{ ml: 2 }} />
                    <Skeleton variant="rounded" height={18} width="70%" sx={{ ml: 2 }} />
                  </Box>
                </Box>
              ) : (
                <>
                  {(data.claimDetail?.sep ||
                    sortedEncounters.some((enc: any) =>
                      extractCoverageEligibilityResponse(enc)
                    )) && (
                    <Box sx={{ mt: 0.5 }}>
                      <ListItemButton
                        onClick={() => handleOutlineClick('enc-sep-section')}
                        sx={{
                          borderRadius: 1,
                          py: 0.5,
                          px: 1,
                          color: activeId === 'enc-sep-section' ? 'primary.main' : 'text.primary',
                          bgcolor:
                            activeId === 'enc-sep-section'
                              ? (theme) => alpha(theme.palette.primary.main, 0.08)
                              : 'transparent',
                          '&:hover': {
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography
                              variant="body2"
                              noWrap
                              sx={{
                                fontWeight: 500,
                                color:
                                  activeId === 'enc-sep-section' ? 'primary.main' : 'text.primary',
                              }}
                            >
                              {t('viewer.sepTitle', 'Surat Eligibilitas Peserta (SEP)')}
                            </Typography>
                          }
                        />
                      </ListItemButton>
                    </Box>
                  )}

                  {sortedEncounters.map((enc: any, encIdx: number) => {
                    const bundleEntries = Array.isArray(enc.entry) ? enc.entry : [];
                    const entries = bundleEntries.map((e: any) => e.resource || e);
                    const encounterResource =
                      entries.find((r: any) => r && r.resourceType === 'Encounter') || enc;
                    const rawEncClass = getCodeableConceptDisplay(
                      encounterResource?.class,
                      'Encounter'
                    );
                    const encClass = mapEncounterClass(rawEncClass);
                    const encDate = encounterResource?.period?.start
                      ? new Date(encounterResource.period.start).toLocaleDateString(
                          getActiveLocale(),
                          {
                            day: 'numeric',
                            month: 'short',
                          }
                        )
                      : '';
                    const hasSpri =
                      isInpatientEncounter(encounterResource) ||
                      isEmergencyEncounter(encounterResource);

                    const dispenses = entries.filter(
                      (r: any) =>
                        r && r.resourceType === 'MedicationDispense' && !isEnteredInError(r)
                    );
                    let has7Days = false;
                    let has23Days = false;
                    dispenses.forEach((d: any) => {
                      const identifiers = Array.isArray(d.identifier) ? d.identifier : [];
                      const chronicId = identifiers.find(
                        (id: any) =>
                          id?.system === 'http://sys-ids.kemkes.go.id/claim-dispense-type'
                      );
                      if (chronicId) {
                        if (chronicId.value === '7-hari-inacbg') {
                          has7Days = true;
                        } else if (chronicId.value === '23-hari-apotek-online') {
                          has23Days = true;
                        }
                      }
                    });

                    // Extract and sort compositions: Resumes first, then Reports (ordered: Operasi, Persalinan, Tindakan, Anestesi). Within groups, sort descending by date.
                    const compositions = getResourcesByType(enc, 'Composition');
                    const sortedComps = [...compositions].sort((a: any, b: any) => {
                      const codeA = a.type?.coding?.[0]?.code;
                      const codeB = b.type?.coding?.[0]?.code;
                      const reportOrderMap: Record<string, number> = {
                        '11504-8': 1, // Laporan Operasi
                        '57057-2': 2, // Laporan Persalinan
                        '28570-0': 3, // Laporan Tindakan
                        '84062-9': 4, // Laporan Anestesi
                      };
                      const isReportA = codeA
                        ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeA)
                        : false;
                      const isReportB = codeB
                        ? Object.prototype.hasOwnProperty.call(reportOrderMap, codeB)
                        : false;

                      if (isReportA !== isReportB) {
                        return isReportA ? 1 : -1;
                      }

                      if (isReportA && isReportB && codeA && codeB) {
                        const orderA = reportOrderMap[codeA];
                        const orderB = reportOrderMap[codeB];
                        if (orderA !== orderB) {
                          return orderA - orderB;
                        }
                      }

                      const dateA = a.date ? new Date(a.date).getTime() : 0;
                      const dateB = b.date ? new Date(b.date).getTime() : 0;
                      return dateB - dateA;
                    });

                    const isEncActive = activeId === `encounter-section-${encIdx}`;

                    return (
                      <Box key={`outline-enc-${encIdx}`} sx={{ mt: 0.5 }}>
                        <ListItemButton
                          onClick={() => handleOutlineClick(`encounter-section-${encIdx}`)}
                          sx={{
                            borderRadius: 1,
                            py: 0.5,
                            px: 1,
                            color: isEncActive ? 'primary.main' : 'text.primary',
                            bgcolor: isEncActive
                              ? (theme) => alpha(theme.palette.primary.main, 0.08)
                              : 'transparent',
                            '&:hover': {
                              bgcolor: 'action.hover',
                            },
                          }}
                        >
                          <ListItemText
                            primary={
                              <Typography
                                variant="body2"
                                noWrap
                                sx={{
                                  fontWeight: 400,
                                  color: isEncActive ? 'primary.main' : 'text.primary',
                                }}
                              >
                                {`${encClass}${encDate ? ` (${encDate})` : ''}`}
                              </Typography>
                            }
                          />
                        </ListItemButton>

                        {/* Encounter Outline Sub-items */}
                        <Box
                          sx={{
                            pl: 2.5,
                            mt: 0.25,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 0.25,
                          }}
                        >
                          <ListItemButton
                            onClick={() => handleOutlineClick(`enc-detail-${encIdx}`)}
                            sx={{
                              py: 0.25,
                              px: 1,
                              borderRadius: 1,
                              bgcolor:
                                activeId === `enc-detail-${encIdx}`
                                  ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                  : 'transparent',
                            }}
                          >
                            <ListItemText
                              primary={
                                <Typography
                                  variant="caption"
                                  noWrap
                                  sx={{
                                    color:
                                      activeId === `enc-detail-${encIdx}`
                                        ? 'primary.main'
                                        : 'text.secondary',
                                    fontWeight: 400,
                                  }}
                                >
                                  {t('viewer.encounterDetail', 'Detail Encounter')}
                                </Typography>
                              }
                            />
                          </ListItemButton>
                          {hasSpri && (
                            <ListItemButton
                              onClick={() => handleOutlineClick(`enc-spri-${encIdx}`)}
                              sx={{
                                py: 0.25,
                                px: 1,
                                borderRadius: 1,
                                bgcolor:
                                  activeId === `enc-spri-${encIdx}`
                                    ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                    : 'transparent',
                              }}
                            >
                              <ListItemText
                                primary={
                                  <Typography
                                    variant="caption"
                                    noWrap
                                    sx={{
                                      color:
                                        activeId === `enc-spri-${encIdx}`
                                          ? 'primary.main'
                                          : 'text.secondary',
                                      fontWeight: 400,
                                    }}
                                  >
                                    {t('viewer.spriTitle', 'SPRI / Surat Rujukan Inap')}
                                  </Typography>
                                }
                              />
                            </ListItemButton>
                          )}

                          {sortedComps.length > 0 ? (
                            sortedComps.map((comp: any, compIdx: number) => {
                              const compTypeCode = comp.type?.coding?.[0]?.code;
                              const resTitle = compTypeCode
                                ? RESUME_TITLE_BY_COMPOSITION_TYPE[compTypeCode] ||
                                  t('viewer.resumeMedis', 'Resume Medis')
                                : t('viewer.resumeMedis', 'Resume Medis');
                              const compId = comp.id || `composition-${compIdx}`;
                              const isCompActive =
                                activeId === `enc-composition-${encIdx}-${compId}`;
                              return (
                                <ListItemButton
                                  key={`outline-enc-${encIdx}-comp-${compId}`}
                                  onClick={() =>
                                    handleOutlineClick(`enc-composition-${encIdx}-${compId}`)
                                  }
                                  sx={{
                                    py: 0.25,
                                    px: 1,
                                    borderRadius: 1,
                                    bgcolor: isCompActive
                                      ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                      : 'transparent',
                                  }}
                                >
                                  <ListItemText
                                    primary={
                                      <Typography
                                        variant="caption"
                                        noWrap
                                        sx={{
                                          color: isCompActive ? 'primary.main' : 'text.secondary',
                                          fontWeight: 400,
                                        }}
                                      >
                                        {resTitle}
                                      </Typography>
                                    }
                                  />
                                </ListItemButton>
                              );
                            })
                          ) : (
                            <ListItemButton
                              onClick={() => handleOutlineClick(`enc-resume-${encIdx}`)}
                              sx={{
                                py: 0.25,
                                px: 1,
                                borderRadius: 1,
                                bgcolor:
                                  activeId === `enc-resume-${encIdx}`
                                    ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                    : 'transparent',
                              }}
                            >
                              <ListItemText
                                primary={
                                  <Typography
                                    variant="caption"
                                    noWrap
                                    sx={{
                                      color:
                                        activeId === `enc-resume-${encIdx}`
                                          ? 'primary.main'
                                          : 'text.secondary',
                                      fontWeight: 400,
                                    }}
                                  >
                                    {t('viewer.resumeMedis', 'Resume Medis')}
                                  </Typography>
                                }
                              />
                            </ListItemButton>
                          )}

                          <ListItemButton
                            onClick={() => handleOutlineClick(`enc-soap-${encIdx}`)}
                            sx={{
                              py: 0.25,
                              px: 1,
                              borderRadius: 1,
                              bgcolor:
                                activeId === `enc-soap-${encIdx}`
                                  ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                  : 'transparent',
                            }}
                          >
                            <ListItemText
                              primary={
                                <Typography
                                  variant="caption"
                                  noWrap
                                  sx={{
                                    color:
                                      activeId === `enc-soap-${encIdx}`
                                        ? 'primary.main'
                                        : 'text.secondary',
                                    fontWeight: 400,
                                  }}
                                >
                                  {t('viewer.soapDocumentation', 'SOAP Documentation')}
                                </Typography>
                              }
                            />
                          </ListItemButton>

                          {/* Chronic Medication indicator/nested nodes */}
                          {(has7Days || has23Days) && (
                            <Box
                              sx={{
                                pl: 1,
                                ml: 1,
                                mt: 0.5,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 0.25,
                                borderLeft: '2px solid',
                                borderColor: 'primary.main',
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  px: 1,
                                  py: 0.25,
                                  color: 'primary.main',
                                  fontWeight: 600,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 0.5,
                                }}
                              >
                                {t('viewer.chronicMeds', 'Obat Kronis > 7 hari')}
                              </Typography>
                              <Box
                                sx={{
                                  pl: 0.5,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 0.25,
                                }}
                              >
                                {has7Days && (
                                  <ListItemButton
                                    onClick={() => handleOutlineClick(`enc-soap-${encIdx}`)}
                                    sx={{
                                      py: 0.15,
                                      px: 1,
                                      borderRadius: 1,
                                      bgcolor: 'transparent',
                                    }}
                                  >
                                    <ListItemText
                                      primary={
                                        <Typography
                                          variant="caption"
                                          noWrap
                                          sx={{
                                            color: 'text.secondary',
                                            fontWeight: 400,
                                            fontSize: '0.72rem',
                                          }}
                                        >
                                          {t('viewer.chronicMeds1to7', '1 - 7 hari')}
                                        </Typography>
                                      }
                                    />
                                  </ListItemButton>
                                )}
                                {has23Days && (
                                  <ListItemButton
                                    onClick={() => handleOutlineClick(`enc-soap-${encIdx}`)}
                                    sx={{
                                      py: 0.15,
                                      px: 1,
                                      borderRadius: 1,
                                      bgcolor: 'transparent',
                                    }}
                                  >
                                    <ListItemText
                                      primary={
                                        <Typography
                                          variant="caption"
                                          noWrap
                                          sx={{
                                            color: 'text.secondary',
                                            fontWeight: 400,
                                            fontSize: '0.72rem',
                                          }}
                                        >
                                          {t('viewer.chronicMeds8to30', '8 - 30 hari')}
                                        </Typography>
                                      }
                                    />
                                  </ListItemButton>
                                )}
                              </Box>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    );
                  })}

                  {sortedEncounters.length > 0 && (
                    <Box sx={{ mt: 0.5 }}>
                      <ListItemButton
                        onClick={() => handleOutlineClick('cost-section')}
                        sx={{
                          borderRadius: 1,
                          py: 0.5,
                          px: 1,
                          color: isCostDomainActiveId(activeId) ? 'primary.main' : 'text.primary',
                          bgcolor: isCostDomainActiveId(activeId)
                            ? (theme) => alpha(theme.palette.primary.main, 0.08)
                            : 'transparent',
                          '&:hover': {
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography
                              variant="body2"
                              noWrap
                              sx={{
                                fontWeight: 500,
                                color: isCostDomainActiveId(activeId)
                                  ? 'primary.main'
                                  : 'text.primary',
                              }}
                            >
                              {t('viewer.costDetails', 'Rincian Biaya')}
                            </Typography>
                          }
                        />
                      </ListItemButton>

                      <Box
                        sx={{
                          pl: 2.5,
                          mt: 0.25,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.25,
                        }}
                      >
                        <ListItemButton
                          onClick={() => handleOutlineClick('cost-summary')}
                          sx={{
                            py: 0.25,
                            px: 1,
                            borderRadius: 1,
                            bgcolor:
                              activeId === 'cost-summary'
                                ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                : 'transparent',
                          }}
                        >
                          <ListItemText
                            primary={
                              <Typography
                                variant="caption"
                                noWrap
                                sx={{
                                  color:
                                    activeId === 'cost-summary' ? 'primary.main' : 'text.secondary',
                                  fontWeight: 400,
                                }}
                              >
                                {t('viewer.costSummary', 'Ringkasan Biaya')}
                              </Typography>
                            }
                          />
                        </ListItemButton>

                        {sortedEncounters.map((enc: any, encIdx: number) => {
                          const costId = getEncounterCostPanelId(encIdx);
                          const label = buildEncounterGroupLabel(enc);
                          return (
                            <ListItemButton
                              key={costId}
                              onClick={() => handleOutlineClick(costId)}
                              sx={{
                                py: 0.25,
                                px: 1,
                                borderRadius: 1,
                                bgcolor:
                                  activeId === costId
                                    ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                    : 'transparent',
                              }}
                            >
                              <ListItemText
                                primary={
                                  <Typography
                                    variant="caption"
                                    noWrap
                                    sx={{
                                      color:
                                        activeId === costId ? 'primary.main' : 'text.secondary',
                                      fontWeight: 400,
                                    }}
                                  >
                                    {label}
                                  </Typography>
                                }
                              />
                            </ListItemButton>
                          );
                        })}
                      </Box>
                    </Box>
                  )}
                </>
              )}
            </Box>
          </Paper>
        )}

        {/* Content Area - Takes Full Width and leaves space on the left only on wide screens */}
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          {historyPanel.open && historyPanel.selectedResource != null ? (
            <HistoricalResourceCardView
              resource={historyPanel.selectedResource}
              sourcePayload={historyPanel.sourcePayload}
              historyContext={historyPanel.context}
              onClearSelection={clearSelection}
              onOpenRaw={evidenceDrawer.handleOpenRaw}
            />
          ) : null}

          <Activity
            mode={historyPanel.open && historyPanel.selectedResource != null ? 'hidden' : 'visible'}
          >
            <Box>
              {data.loading && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box display="flex" alignItems="center" gap={1.5} sx={{ mb: 0.5 }}>
                    <CircularProgress size={18} />
                    <Typography variant="body2" color="text.secondary">
                      {t('viewer.loadingData', 'Loading data...')}
                    </Typography>
                  </Box>

                  <Paper sx={{ p: 2.5 }}>
                    <Skeleton variant="text" width="35%" height={28} sx={{ mb: 1.5 }} />
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                        gap: 2,
                      }}
                    >
                      <Skeleton variant="rounded" height={72} />
                      <Skeleton variant="rounded" height={72} />
                    </Box>
                  </Paper>

                  <Paper sx={{ p: 2.5 }}>
                    <Skeleton variant="text" width="28%" height={26} sx={{ mb: 1.5 }} />
                    <Skeleton variant="rounded" height={24} sx={{ mb: 1 }} />
                    <Skeleton variant="rounded" height={24} width="85%" sx={{ mb: 1 }} />
                    <Skeleton variant="rounded" height={24} width="65%" />
                  </Paper>

                  <Paper sx={{ p: 2.5 }}>
                    <Skeleton variant="text" width="24%" height={26} sx={{ mb: 1.5 }} />
                    <Skeleton variant="rounded" height={120} />
                  </Paper>
                </Box>
              )}

              {data.error && (
                <Box sx={{ mb: 3 }}>
                  <Paper sx={{ p: 2, bgcolor: '#FFF3CD' }}>
                    <Typography variant="body2" color="text.secondary">
                      {data.error}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {!dataBusy && data.encounterEverythings.length === 0 && !data.error && (
                <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
                  <Typography>
                    {t(
                      'viewer.noEncounterDataAvailable',
                      'No encounter data available for this claim.'
                    )}
                  </Typography>
                </Paper>
              )}

              {/* 1. Claim Section */}
              {data.claimDetail && !data.loading && !hideClaimSection && (
                <Box id="klaim-section">
                  <Box
                    display="flex"
                    justifyContent="center"
                    sx={{
                      my: 2,
                      p: 2,
                      backgroundColor: (theme) => alpha(tone(theme, 'primary', 'lighter'), 0.3),
                    }}
                  >
                    <Typography variant="h4" sx={{ fontWeight: 300 }}>
                      {t('viewer.claimSectionTitle', 'Klaim')}
                    </Typography>
                  </Box>
                  <ClaimViewer
                    claimDetail={data.claimDetail}
                    onOpenRaw={(p) => evidenceDrawer.handleOpenRaw(p)}
                  />
                </Box>
              )}

              {/* 2. EMR / Encounters Section */}
              {isRefreshingEncounters && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 4 }}>
                  <Box display="flex" alignItems="center" gap={1.5} sx={{ mb: 0.5 }}>
                    <CircularProgress size={18} />
                    <Typography variant="body2" color="text.secondary">
                      {t('viewer.refreshingEncounters', 'Refreshing encounters...')}
                    </Typography>
                  </Box>

                  <Paper sx={{ p: 2.5 }}>
                    <Skeleton variant="text" width="35%" height={28} sx={{ mb: 1.5 }} />
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                        gap: 2,
                      }}
                    >
                      <Skeleton variant="rounded" height={72} />
                      <Skeleton variant="rounded" height={72} />
                    </Box>
                  </Paper>

                  <Paper sx={{ p: 2.5 }}>
                    <Skeleton variant="text" width="28%" height={26} sx={{ mb: 1.5 }} />
                    <Skeleton variant="rounded" height={24} sx={{ mb: 1 }} />
                    <Skeleton variant="rounded" height={24} width="85%" sx={{ mb: 1 }} />
                    <Skeleton variant="rounded" height={24} width="65%" />
                  </Paper>

                  <Paper sx={{ p: 2.5 }}>
                    <Skeleton variant="text" width="24%" height={26} sx={{ mb: 1.5 }} />
                    <Skeleton variant="rounded" height={120} />
                  </Paper>
                </Box>
              )}

              {!dataBusy && data.encounterEverythings.length > 0 && (
                <Box id="encounter-section" sx={{ mt: 4 }}>
                  <Box
                    display="flex"
                    justifyContent="center"
                    sx={{
                      position: 'relative',
                      my: 2,
                      p: 2,
                      backgroundColor: (theme) => alpha(tone(theme, 'primary', 'lighter'), 0.3),
                    }}
                  >
                    <Typography variant="h4" sx={{ fontWeight: 300 }}>
                      {t('viewer.emrSectionTitle', 'Dokumen Klaim Elektronik')}
                    </Typography>
                    <IntegratedViewerEmrActionsMenu
                      claimSep={data.claimDetail?.sep}
                      dataLoading={dataBusy}
                      encounterEverythingsRef={encounterEverythingsRef}
                      onRefreshEncounters={handleRefreshEncounters}
                    />
                  </Box>
                  <EmrDetail
                    claimDetail={data.claimDetail}
                    encounters={sortedEncounters}
                    imagingStudyCache={imagingStudyCache.imagingStudyCache}
                    onOpenDicom={dicomViewer.openDicomModal}
                    onOpenRaw={evidenceDrawer.handleOpenRaw}
                    studyObservationsCache={imagingStudyCache.studyObservationsCache}
                    studyReportsCache={imagingStudyCache.studyReportsCache}
                  />
                </Box>
              )}

              {/* 3. Cost domain — after all clinical encounter content */}
              {!dataBusy && sortedEncounters.length > 0 && (
                <EncounterCostDetail
                  ref={costDetailRef}
                  encounters={sortedEncounters}
                  onOpenRaw={evidenceDrawer.handleOpenRaw}
                  expandEncounterIdx={expandCostEncounterIdx}
                />
              )}
            </Box>
          </Activity>
        </Box>

        {historyPanel.open && (
          <ResourceHistoryPanel
            resourceType={historyPanel.resourceType}
            resourceId={historyPanel.resourceId}
            sourcePayload={historyPanel.sourcePayload}
            context={historyPanel.context}
            selectedVersionId={historyPanel.selectedVersionId}
            onSelectVersion={selectVersion}
            onClose={closeHistory}
            onOpenRaw={evidenceDrawer.handleOpenRaw}
          />
        )}
      </Box>

      {/* Modals and Drawers */}
      <EvidenceDrawer
        open={evidenceDrawer.drawerOpen}
        onClose={evidenceDrawer.handleCloseRaw}
        payload={evidenceDrawer.drawerPayload}
      />

      <Suspense fallback={null}>
        <DicomViewer
          open={dicomViewer.dicomModalOpen}
          study={dicomViewer.dicomStudy}
          seriesIndex={dicomViewer.dicomSeriesIndex}
          instanceIndex={dicomViewer.dicomInstanceIndex}
          seriesThumbnails={dicomViewer.dicomSeriesThumbnails}
          onClose={dicomViewer.closeDicomModal}
          onSeriesChange={dicomViewer.handleSeriesChange}
          onInstanceChange={dicomViewer.handleInstanceChange}
        />
      </Suspense>

      {signatureVerification.signatureVerifyData && (
        <SignatureVerificationDialog
          open={signatureVerification.signatureVerifyDialogOpen}
          onClose={signatureVerification.closeDialog}
          provenance={signatureVerification.signatureVerifyData.provenance}
          targetResource={null}
        />
      )}

      {data.claimDetail && !hideClaimSection && (
        <ClaimConfidenceDock result={confidenceResult} loading={dataBusy} />
      )}
    </>
  );
}

// Main component that sets up data fetching and context
export function IntegratedViewer({
  fetchStrategy: fetchStrategyProp,
  encounterIds,
  breadcrumbConfig,
  fetchKey,
  onClaimLoaded,
  hideClaimSection: hideClaimSectionProp = false,
  filterConfig,
  fetchEncounterBundles,
  onLoadError,
}: IntegratedViewerProps) {
  const hideClaimSection = hideClaimSectionProp || !!encounterIds;
  const idsKey = encounterIds?.join(',');
  const fetchStrategy = useMemo<FetchClaimStrategy>(() => {
    if (fetchStrategyProp) return fetchStrategyProp;
    if (!encounterIds) {
      return async () => {
        throw new Error('ice-kit-ui: IntegratedViewer needs `fetchStrategy` or `encounterIds`.');
      };
    }
    // Minimal claim so the encounter pipeline runs; claim UI is hidden in this mode.
    const synthetic = { satusehat_encounter: encounterIds } as unknown as ClaimDetail;
    return async () => synthetic;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- idsKey is the stable identity of encounterIds
  }, [fetchStrategyProp, idsKey]);

  const data = useEncounterData({
    fetchStrategy,
    autoFetch: true,
    fetchKey,
    onClaimLoaded,
    fetchEncounterBundles,
    onLoadError,
  });

  return (
    <EncounterEverythingProvider>
      <IntegratedViewerWithData
        data={data}
        breadcrumbConfig={breadcrumbConfig}
        hideClaimSection={hideClaimSection}
        filterConfig={filterConfig}
      />
    </EncounterEverythingProvider>
  );
}
