import { Enums } from '@cornerstonejs/core';
import React, { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { useTheme } from '@mui/material/styles';
import {
  Box,
  Chip,
  Alert,
  Slider,
  Button,
  Select,
  Switch,
  Divider,
  Tooltip,
  MenuItem,
  Typography,
  IconButton,
  useMediaQuery,
  LinearProgress,
  CircularProgress,
  FormControlLabel,
} from '@mui/material';

import { Icon } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { VolumeLoaderService } from './VolumeLoaderService';
import { OrthogonalVolumeViewportManager } from './OrthogonalVolumeViewportManager';
import { getInitialMprWindowLevel, hasDicomWindowInMetadata } from './mpr-window-level';

import type { VolumeLayoutProps } from './types';

const RENDERING_ENGINE_ID = 'my-pacs-engine';

// Window/Level presets for MPR (manual selection). DICOM = from study tags (see mpr-window-level).
const WL_PRESETS = [
  { name: 'DICOM', ww: 0, wc: 0 },
  { name: 'CT Abdomen', ww: 400, wc: 50 },
  { name: 'CT Brain', ww: 80, wc: 40 },
  { name: 'CT Bone', ww: 2000, wc: 300 },
  { name: 'CT Lung', ww: 1500, wc: -600 },
  { name: 'CT Mediastinum', ww: 350, wc: 50 },
  { name: 'CT Liver', ww: 150, wc: 30 },
  { name: 'MR T1', ww: 1000, wc: 500 },
  { name: 'MR T2', ww: 1500, wc: 750 },
  { name: 'Auto', ww: 0, wc: 0 },
];

export const OrthogonalVolumeLayout: React.FC<VolumeLayoutProps> = ({
  imageIds,
  seriesInstanceUID,
  onClose,
  onRequestReload,
  modality = null,
  firstInstanceMetadata = null,
  seriesDescription = null,
}) => {
  const t = useLabels();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const axialRef = useRef<HTMLDivElement>(null);
  const sagittalRef = useRef<HTMLDivElement>(null);
  const coronalRef = useRef<HTMLDivElement>(null);
  const managerRef = useRef<OrthogonalVolumeViewportManager | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isMipActive, setIsMipActive] = useState(false);
  const [slabThickness, setSlabThickness] = useState(10);
  /** Cornerstone3D crosshairs example: optional sync of slab thickness across planes */
  const [slabThicknessSync, setSlabThicknessSync] = useState(false);
  const [slabProjection, setSlabProjection] = useState<'mip' | 'minip' | 'aip'>('mip');
  const [activeTool, setActiveTool] = useState<'crosshairs' | 'windowLevel'>('crosshairs');
  const [selectedPreset, setSelectedPreset] = useState(
    () => getInitialMprWindowLevel(modality, firstInstanceMetadata, seriesDescription).presetName
  );
  const dicomWlRef = useRef<{ ww: number; wc: number } | null>(null);

  const showDicomPreset = useMemo(
    () => hasDicomWindowInMetadata(firstInstanceMetadata),
    [firstInstanceMetadata]
  );

  const imageIdsKey = imageIds.join('\u0001');
  const mprEngineId = `${RENDERING_ENGINE_ID}_ortho_${seriesInstanceUID.slice(-8)}`;
  const loadProgressRef = useRef(-1);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        setIsLoading(true);
        setLoadError(null);
        loadProgressRef.current = -1;
        setLoadProgress(0);

        const manager = new OrthogonalVolumeViewportManager(mprEngineId);
        managerRef.current = manager;

        manager.initialize({
          axial: axialRef.current!,
          sagittal: sagittalRef.current!,
          coronal: coronalRef.current!,
        });

        const volumeId = `cornerstoneStreamingImageVolume:${seriesInstanceUID}`;
        const loader = VolumeLoaderService.getInstance();

        await loader.createAndCacheVolume(volumeId, imageIds, (detail) => {
          if (cancelled) return;
          const p = Math.round(detail.percentage);
          if (p === loadProgressRef.current && p < 100) return;
          loadProgressRef.current = p;
          setLoadProgress(p);
        });

        if (cancelled) return;

        await manager.setVolume(volumeId);

        const wl = getInitialMprWindowLevel(modality, firstInstanceMetadata, seriesDescription);
        if (wl.presetName === 'DICOM') {
          dicomWlRef.current = { ww: wl.windowWidth, wc: wl.windowCenter };
        } else {
          dicomWlRef.current = null;
        }
        manager.setWindowLevel(wl.windowWidth, wl.windowCenter);
        setSelectedPreset(wl.presetName);

        setIsLoading(false);
      } catch (error: any) {
        if (!cancelled) {
          console.error('[OrthogonalVolumeLayout] Initialization failed:', error);
          setLoadError(error?.message || 'Failed to load MPR volume');
          setIsLoading(false);
        }
      }
    };

    if (axialRef.current && sagittalRef.current && coronalRef.current && imageIdsKey) {
      void init();
    }

    return () => {
      cancelled = true;
      managerRef.current?.destroy();
      managerRef.current = null;
    };
  }, [
    imageIdsKey,
    seriesInstanceUID,
    mprEngineId,
    modality,
    firstInstanceMetadata,
    seriesDescription,
  ]);

  useEffect(() => {
    managerRef.current?.setSlabThicknessSyncEnabled(slabThicknessSync);
  }, [slabThicknessSync]);

  useEffect(() => {
    const m = managerRef.current;
    if (!m || isLoading) return;
    if (!isMipActive) return;
    const blendMode =
      slabProjection === 'mip'
        ? Enums.BlendModes.MAXIMUM_INTENSITY_BLEND
        : slabProjection === 'minip'
          ? Enums.BlendModes.MINIMUM_INTENSITY_BLEND
          : Enums.BlendModes.AVERAGE_INTENSITY_BLEND;
    m.setBlendMode(blendMode);
    m.setCrosshairsSlabBlendMode(blendMode);
  }, [isMipActive, slabProjection, isLoading]);

  const handleMipToggle = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const active = event.target.checked;
      setIsMipActive(active);

      if (managerRef.current) {
        const blendMode = active
          ? slabProjection === 'mip'
            ? Enums.BlendModes.MAXIMUM_INTENSITY_BLEND
            : slabProjection === 'minip'
              ? Enums.BlendModes.MINIMUM_INTENSITY_BLEND
              : Enums.BlendModes.AVERAGE_INTENSITY_BLEND
          : Enums.BlendModes.COMPOSITE;
        managerRef.current.setBlendMode(blendMode);
        if (active) {
          managerRef.current.setCrosshairsSlabBlendMode(blendMode);
          managerRef.current.setSlabThickness(slabThickness);
        } else {
          managerRef.current.setSlabThickness(0);
        }
      }
    },
    [slabThickness, slabProjection]
  );

  const handleSlabChange = useCallback(
    (_: Event, value: number | number[]) => {
      const thickness = value as number;
      setSlabThickness(thickness);
      if (managerRef.current && isMipActive) {
        managerRef.current.setSlabThickness(thickness);
      }
    },
    [isMipActive]
  );

  const handleToolChange = useCallback((tool: 'crosshairs' | 'windowLevel') => {
    setActiveTool(tool);
    managerRef.current?.setActiveTool(tool);
  }, []);

  const handlePresetChange = useCallback(
    (presetName: string) => {
      setSelectedPreset(presetName);
      const m = managerRef.current;
      if (!m) return;

      if (presetName === 'DICOM') {
        if (dicomWlRef.current) {
          m.setWindowLevel(dicomWlRef.current.ww, dicomWlRef.current.wc);
          return;
        }
        const fromTags = getInitialMprWindowLevel(
          modality,
          firstInstanceMetadata,
          seriesDescription
        );
        if (fromTags.presetName === 'DICOM') {
          m.setWindowLevel(fromTags.windowWidth, fromTags.windowCenter);
        }
        return;
      }
      if (presetName === 'Auto') {
        const auto = getInitialMprWindowLevel(modality, null, seriesDescription);
        m.setWindowLevel(auto.windowWidth, auto.windowCenter);
        return;
      }
      const preset = WL_PRESETS.find((p) => p.name === presetName);
      if (preset && preset.ww > 0) {
        m.setWindowLevel(preset.ww, preset.wc);
      }
    },
    [modality, seriesDescription, firstInstanceMetadata]
  );

  const handleReset = useCallback(() => {
    managerRef.current?.resetViewports();
  }, []);

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        bgcolor: '#0a0a0a',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Compact Toolbar */}
      <Box
        sx={{
          px: 1.5,
          py: 0.75,
          bgcolor: '#1a1a1a',
          borderBottom: '1px solid #333',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: isMobile ? 'nowrap' : 'wrap',
          overflowX: isMobile ? 'auto' : 'visible',
          minHeight: 44,
          '&::-webkit-scrollbar': { height: 4 },
          '&::-webkit-scrollbar-thumb': { bgcolor: '#444', borderRadius: 2 },
        }}
      >
        {/* Title */}
        <Typography
          variant="caption"
          sx={{ color: '#4a9eff', fontWeight: 'bold', fontSize: '0.75rem', flexShrink: 0 }}
        >
          {t('dicom.mprPlanesTitle', 'MPR – Axial / Coronal / Sagittal')}
        </Typography>

        <Divider orientation="vertical" flexItem sx={{ borderColor: '#333' }} />

        {/* Tool Switch */}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title={t('dicom.tooltipCrosshairs', 'Crosshairs (navigate MPR planes)')}>
            <IconButton
              size="small"
              onClick={() => handleToolChange('crosshairs')}
              sx={{
                width: 28,
                height: 28,
                color: activeTool === 'crosshairs' ? '#4a9eff' : '#888',
                bgcolor: activeTool === 'crosshairs' ? 'rgba(74,158,255,0.15)' : 'transparent',
                border:
                  activeTool === 'crosshairs'
                    ? '1px solid rgba(74,158,255,0.4)'
                    : '1px solid transparent',
                '&:hover': { bgcolor: 'rgba(74,158,255,0.1)' },
              }}
            >
              <Icon icon={'ic:round-gps-fixed' as any} width={16} />
            </IconButton>
          </Tooltip>
          <Tooltip
            title={t(
              'dicom.tooltipWindowLevel',
              'Window/Level (drag to adjust brightness/contrast)'
            )}
          >
            <IconButton
              size="small"
              onClick={() => handleToolChange('windowLevel')}
              sx={{
                width: 28,
                height: 28,
                color: activeTool === 'windowLevel' ? '#ff9800' : '#888',
                bgcolor: activeTool === 'windowLevel' ? 'rgba(255,152,0,0.15)' : 'transparent',
                border:
                  activeTool === 'windowLevel'
                    ? '1px solid rgba(255,152,0,0.4)'
                    : '1px solid transparent',
                '&:hover': { bgcolor: 'rgba(255,152,0,0.1)' },
              }}
            >
              <Icon icon={'ic:round-tune' as any} width={16} />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('dicom.tooltipResetViewports', 'Reset All Viewports')}>
            <IconButton
              size="small"
              onClick={handleReset}
              sx={{
                width: 28,
                height: 28,
                color: '#888',
                '&:hover': { color: '#4a9eff', bgcolor: 'rgba(74,158,255,0.1)' },
              }}
            >
              <Icon icon={'ic:round-restart-alt' as any} width={16} />
            </IconButton>
          </Tooltip>
        </Box>

        <Divider orientation="vertical" flexItem sx={{ borderColor: '#333' }} />

        {/* W/L Presets */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" sx={{ color: '#888', fontSize: '0.65rem', flexShrink: 0 }}>
            W/L:
          </Typography>
          <Select
            value={selectedPreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            size="small"
            sx={{
              height: 24,
              fontSize: '0.7rem',
              color: '#ccc',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: '#444' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#666' },
              '& .MuiSelect-select': { py: 0, px: 1 },
              '& .MuiSvgIcon-root': { color: '#888', fontSize: 16 },
            }}
          >
            {WL_PRESETS.filter((p) => p.name !== 'DICOM' || showDicomPreset).map((p) => (
              <MenuItem key={p.name} value={p.name} sx={{ fontSize: '0.75rem' }}>
                {p.name === 'DICOM' ? t('dicom.presetDicomTags', 'DICOM (study tags)') : p.name}
              </MenuItem>
            ))}
          </Select>
        </Box>

        <Divider orientation="vertical" flexItem sx={{ borderColor: '#333' }} />

        {/* MIP Toggle */}
        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={isMipActive}
              onChange={handleMipToggle}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: '#4a9eff' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  bgcolor: 'rgba(74,158,255,0.5)',
                },
              }}
            />
          }
          label={
            <Typography
              variant="caption"
              sx={{ color: isMipActive ? '#4a9eff' : '#888', fontSize: '0.7rem' }}
            >
              MIP
            </Typography>
          }
          sx={{ m: 0 }}
        />

        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={slabThicknessSync}
              onChange={(e) => setSlabThicknessSync(e.target.checked)}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: '#ab47bc' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  bgcolor: 'rgba(171,71,188,0.45)',
                },
              }}
            />
          }
          label={
            <Typography
              variant="caption"
              sx={{ color: slabThicknessSync ? '#ce93d8' : '#888', fontSize: '0.7rem' }}
            >
              {t('dicom.syncSlab', 'Sync slab')}
            </Typography>
          }
          sx={{ m: 0 }}
        />

        {isMipActive && (
          <>
            <Select
              value={slabProjection}
              onChange={(e) => setSlabProjection(e.target.value as 'mip' | 'minip' | 'aip')}
              size="small"
              sx={{
                height: 24,
                minWidth: 88,
                fontSize: '0.68rem',
                color: '#ccc',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: '#444' },
                '& .MuiSelect-select': { py: 0, px: 1 },
                '& .MuiSvgIcon-root': { color: '#888', fontSize: 16 },
              }}
            >
              <MenuItem value="mip" sx={{ fontSize: '0.75rem' }}>
                MIP
              </MenuItem>
              <MenuItem value="minip" sx={{ fontSize: '0.75rem' }}>
                MINIP
              </MenuItem>
              <MenuItem value="aip" sx={{ fontSize: '0.75rem' }}>
                AIP
              </MenuItem>
            </Select>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 150 }}>
              <Typography
                variant="caption"
                sx={{ color: '#ccc', fontSize: '0.65rem', whiteSpace: 'nowrap' }}
              >
                Slab: {slabThickness}mm
              </Typography>
              <Slider
                size="small"
                value={slabThickness}
                min={1}
                max={100}
                onChange={handleSlabChange}
                sx={{
                  width: 100,
                  color: '#4a9eff',
                  '& .MuiSlider-track': { height: 2 },
                  '& .MuiSlider-rail': { height: 2, opacity: 0.3, bgcolor: '#555' },
                  '& .MuiSlider-thumb': { width: 12, height: 12 },
                }}
              />
            </Box>
          </>
        )}

        {/* Spacer */}
        <Box sx={{ flex: 1 }} />

        {/* Status */}
        {isLoading ? (
          <Chip
            label={`${t('dicom.loading', 'Loading')} ${Math.round(loadProgress)}%`}
            size="small"
            sx={{
              height: 20,
              fontSize: '0.65rem',
              bgcolor: 'rgba(74,158,255,0.15)',
              color: '#4a9eff',
              border: '1px solid rgba(74,158,255,0.3)',
            }}
          />
        ) : (
          <Chip
            label={`● ${t('dicom.ready', 'READY')}`}
            size="small"
            sx={{
              height: 20,
              fontSize: '0.65rem',
              bgcolor: 'rgba(76,175,80,0.15)',
              color: '#4caf50',
              border: '1px solid rgba(76,175,80,0.3)',
            }}
          />
        )}

        {/* Close button */}
        {onClose && (
          <Tooltip title={t('dicom.tooltipCloseMpr', 'Close MPR – return to Stack')}>
            <IconButton
              size="small"
              onClick={onClose}
              sx={{
                width: 24,
                height: 24,
                color: '#888',
                '&:hover': { color: '#ff6b6b', bgcolor: 'rgba(255,107,107,0.1)' },
              }}
            >
              <Icon icon={'ic:round-fit-screen' as any} width={16} />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Loading Progress Bar */}
      {isLoading && (
        <LinearProgress
          variant={loadProgress > 0 ? 'determinate' : 'indeterminate'}
          value={loadProgress}
          sx={{
            height: 2,
            bgcolor: 'rgba(74,158,255,0.1)',
            '& .MuiLinearProgress-bar': { bgcolor: '#4a9eff' },
          }}
        />
      )}

      {/* Error State */}
      {loadError && (
        <Alert
          severity="error"
          sx={{
            mx: 1,
            mt: 1,
            py: 0.5,
            fontSize: '0.75rem',
            bgcolor: 'rgba(211,47,47,0.1)',
            color: '#ef9a9a',
          }}
          action={
            onRequestReload ? (
              <Button
                size="small"
                sx={{ color: '#ef9a9a', fontSize: '0.65rem' }}
                onClick={onRequestReload}
              >
                {t('dicom.reload', 'Reload')}
              </Button>
            ) : undefined
          }
        >
          {t('dicom.mprLoadError', 'MPR Load Error')}: {loadError}
        </Alert>
      )}

      {/* 3-Panel MPR Grid */}
      <Box
        sx={{
          flex: 1,
          p: 0.5,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: 0.5,
          overflow: 'hidden',
        }}
      >
        {/* Axial */}
        <Box
          sx={{
            flex: 1,
            position: 'relative',
            borderRadius: 0.5,
            overflow: 'hidden',
            border: '1px solid #2a2a2a',
          }}
        >
          <Box sx={{ position: 'absolute', top: 6, left: 8, zIndex: 10, pointerEvents: 'none' }}>
            <Chip
              label={t('dicom.axial', 'AXIAL')}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.62rem',
                fontWeight: 'bold',
                bgcolor: 'rgba(0,229,255,0.15)',
                color: '#00e5ff',
                border: '1px solid rgba(0,229,255,0.3)',
              }}
            />
          </Box>
          <div ref={axialRef} style={{ width: '100%', height: '100%' }} />
          {isLoading && !loadError && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'rgba(0,0,0,0.6)',
              }}
            >
              <CircularProgress size={24} sx={{ color: '#00e5ff' }} />
            </Box>
          )}
        </Box>

        {/* Sagittal */}
        <Box
          sx={{
            flex: 1,
            position: 'relative',
            borderRadius: 0.5,
            overflow: 'hidden',
            border: '1px solid #2a2a2a',
          }}
        >
          <Box sx={{ position: 'absolute', top: 6, left: 8, zIndex: 10, pointerEvents: 'none' }}>
            <Chip
              label={t('dicom.sagittal', 'SAGITTAL')}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.62rem',
                fontWeight: 'bold',
                bgcolor: 'rgba(118,255,3,0.15)',
                color: '#76ff03',
                border: '1px solid rgba(118,255,3,0.3)',
              }}
            />
          </Box>
          <div ref={sagittalRef} style={{ width: '100%', height: '100%' }} />
          {isLoading && !loadError && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'rgba(0,0,0,0.6)',
              }}
            >
              <CircularProgress size={24} sx={{ color: '#76ff03' }} />
            </Box>
          )}
        </Box>

        {/* Coronal */}
        <Box
          sx={{
            flex: 1,
            position: 'relative',
            borderRadius: 0.5,
            overflow: 'hidden',
            border: '1px solid #2a2a2a',
          }}
        >
          <Box sx={{ position: 'absolute', top: 6, left: 8, zIndex: 10, pointerEvents: 'none' }}>
            <Chip
              label={t('dicom.coronal', 'CORONAL')}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.62rem',
                fontWeight: 'bold',
                bgcolor: 'rgba(255,234,0,0.15)',
                color: '#ffea00',
                border: '1px solid rgba(255,234,0,0.3)',
              }}
            />
          </Box>
          <div ref={coronalRef} style={{ width: '100%', height: '100%' }} />
          {isLoading && !loadError && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'rgba(0,0,0,0.6)',
              }}
            >
              <CircularProgress size={24} sx={{ color: '#ffea00' }} />
            </Box>
          )}
        </Box>
      </Box>

      {/* Bottom hint */}
      <Box sx={{ px: 1.5, py: 0.5, borderTop: '1px solid #222', display: 'flex', gap: 2 }}>
        <Typography variant="caption" sx={{ color: '#555', fontSize: '0.62rem' }}>
          🖱{' '}
          {activeTool === 'crosshairs'
            ? t(
                'dicom.bottomHintCrosshairs',
                'Left: Crosshairs · Shift+Left: W/L · Right: Zoom · Middle: Pan · Wheel: Scroll'
              )
            : t(
                'dicom.bottomHintWindowLevel',
                'Left: W/L · Right: Zoom · Middle: Pan · Wheel: Scroll'
              )}
        </Typography>
        {isMipActive && (
          <Typography variant="caption" sx={{ color: '#4a9eff', fontSize: '0.62rem' }}>
            MIP {slabThickness}mm
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default OrthogonalVolumeLayout;
