import { useId, useRef, useMemo, useState, useEffect } from 'react';
import { Enums, RenderingEngine, getRenderingEngine } from '@cornerstonejs/core';
import {
  PanTool,
  ZoomTool,
  WindowLevelTool,
  StackScrollTool,
  ToolGroupManager,
  Enums as csToolsEnums,
} from '@cornerstonejs/tools';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Drawer from '@mui/material/Drawer';
import Skeleton from '@mui/material/Skeleton';
import { useTheme } from '@mui/material/styles';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import useMediaQuery from '@mui/material/useMediaQuery';
import CircularProgress from '@mui/material/CircularProgress';

import { tone, iceShadow, neutralBg } from '~/ui';
import { useLabels, useIceClient } from '~/provider/ice-kit-provider';

import { OrthogonalVolumeLayout } from './volume/OrthogonalVolumeLayout';
import { extractStudyUidFromIdentifier } from '../../utils/dicom-helpers';
import { initCornerstone, configureCornerstoneAuth } from '../../utils/cornerstone-init';

type DicomViewerProps = {
  open: boolean;
  study: any | null;
  seriesIndex: number;
  instanceIndex: number;
  seriesThumbnails: Record<number, string>;
  onClose: () => void;
  onSeriesChange: (index: number) => void;
  onInstanceChange: (index: number) => void;
};

type DicomThumbnailProps = {
  studyUid: string | null;
  seriesUid: string;
  instanceUid: string;
  baseURL: string;
};

function DicomThumbnail({ studyUid, seriesUid, instanceUid, baseURL }: DicomThumbnailProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current || !studyUid) return undefined;

    const renderingEngineId = 'my-pacs-engine';
    const viewportId = `thumb-viewport-${seriesUid}`;

    const dicomBaseURL =
      baseURL.startsWith('http') || baseURL.startsWith('//')
        ? baseURL
        : `${window.location.protocol}//${window.location.host}${baseURL}`;

    const imageId = `wadouri:${dicomBaseURL}/imaging-study/dicom?studyUid=${studyUid}&seriesUid=${seriesUid}&instanceUid=${instanceUid}`;

    let renderingEngine = getRenderingEngine(renderingEngineId);
    if (!renderingEngine) {
      renderingEngine = new RenderingEngine(renderingEngineId);
    }

    const viewportInput = {
      viewportId,
      type: Enums.ViewportType.STACK,
      element: elementRef.current,
      defaultOptions: {
        background: [0, 0, 0] as [number, number, number],
      },
    };

    renderingEngine.enableElement(viewportInput);
    const viewport = renderingEngine.getViewport(viewportId) as any;

    viewport.setStack([imageId], 0).then(() => {
      viewport.render();
    });

    return () => {
      if (renderingEngine) {
        try {
          renderingEngine.disableElement(viewportId);
        } catch (e) {
          // ignore
        }
      }
    };
  }, [studyUid, seriesUid, instanceUid, baseURL]);

  return <div ref={elementRef} style={{ width: '100%', height: '100%' }} />;
}

export function DicomViewer({
  open,
  study,
  seriesIndex,
  instanceIndex,
  seriesThumbnails,
  onClose,
  onSeriesChange,
  onInstanceChange,
}: DicomViewerProps) {
  // Per-instance ids so two viewers on one page do not share an engine, viewport or tool group.
  const uid = useId().replace(/:/g, '');
  const engineId = `ice-engine-${uid}`;
  const stackViewportId = `dicom-stack-viewport-${uid}`;
  const toolGroupId = `ice-tool-group-${uid}`;
  const t = useLabels();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const viewportRef = useRef<HTMLDivElement>(null);

  const [layoutMode, setLayoutMode] = useState<'single' | 'mpr'>('single');
  const [mprReloadKey, setMprReloadKey] = useState(0);
  const [csInitialized, setCsInitialized] = useState(false);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [seriesDrawerOpen, setSeriesDrawerOpen] = useState(false);

  // Encapsulated DICOM PDF State
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [pdfLoadError, setPdfLoadError] = useState<boolean>(false);
  const [pdfLoading, setPdfLoading] = useState<boolean>(false);
  const pdfBlobUrlRef = useRef<string | null>(null);

  const studyUid =
    study?.uid || (study ? extractStudyUidFromIdentifier(study.identifier || []) : null);
  const series = study?.series?.[seriesIndex];
  const seriesUid = series?.uid;

  const instances = useMemo(() => {
    if (!series?.instance) return [];
    return [...series.instance].sort((a: any, b: any) => {
      const aNum = Number(a.number || 0);
      const bNum = Number(b.number || 0);
      return aNum - bNum;
    });
  }, [series?.instance]);

  const currentInstance = instances[instanceIndex] || instances[0];

  const [forceImageMode, setForceImageMode] = useState<boolean>(false);

  // Reset forceImageMode when instance changes
  useEffect(() => {
    setForceImageMode(false);
  }, [currentInstance?.uid]);

  const isEncapsulatedPdf = useMemo(() => {
    if (forceImageMode) return false;
    const sopClass = currentInstance?.sopClass?.code || currentInstance?.sopClass || '';
    const mimeType = currentInstance?.mimeType || currentInstance?.mediaType || '';
    const seriesModality = (series?.modality?.code || series?.modality || '').toUpperCase();
    const titleLower = (currentInstance?.title || series?.description || '').toLowerCase();

    // Encapsulated PDF SOP Class UID
    const isEncapsulatedPdfSopClass = sopClass === '1.2.840.10008.5.1.4.1.1.104.1';

    // Standard DICOM Image SOP Classes (CR, DX, CT, MR, US, Secondary Capture, VL Image)
    const isImageSopClass =
      sopClass === '1.2.840.10008.5.1.4.1.1.7' || // Secondary Capture Image Storage
      sopClass === '1.2.840.10008.5.1.4.1.1.77.1.4' || // VL Photographic Image Storage
      sopClass.startsWith('1.2.840.10008.5.1.4.1.1.1') || // Computed Radiography / Digital X-Ray / CT / MR
      sopClass.startsWith('1.2.840.10008.5.1.4.1.1.2') || // CT
      sopClass.startsWith('1.2.840.10008.5.1.4.1.1.4') || // MR
      sopClass.startsWith('1.2.840.10008.5.1.4.1.1.6') || // Ultrasound
      sopClass.startsWith('1.2.840.10008.5.1.4.1.1.77.'); // VL Image Storage family

    if (isImageSopClass) {
      return false;
    }

    // Explicit PDF checks
    if (
      isEncapsulatedPdfSopClass ||
      mimeType === 'application/pdf' ||
      titleLower.includes('.pdf') ||
      titleLower.includes('encapsulated pdf')
    ) {
      return true;
    }

    // Modality DOC fallback if not explicit image SOP class
    if (seriesModality === 'DOC' && !isImageSopClass) {
      return true;
    }

    return false;
  }, [currentInstance, series, forceImageMode]);

  const client = useIceClient();
  const baseURL = client.baseUrl ?? '';

  // Fetch encapsulated PDF blob when instance is PDF
  useEffect(() => {
    const cleanup = () => {
      if (pdfBlobUrlRef.current) {
        URL.revokeObjectURL(pdfBlobUrlRef.current);
        pdfBlobUrlRef.current = null;
      }
    };

    if (!open || !isEncapsulatedPdf || !studyUid || !seriesUid || !currentInstance?.uid) {
      cleanup();
      setPdfBlobUrl(null);
      setPdfLoadError(false);
      setPdfLoading(false);
      return cleanup;
    }

    setPdfLoadError(false);
    setPdfLoading(true);
    let revoked = false;
    const controller = new AbortController();

    client
      .getImagingStudyDicom(
        { studyUid, seriesUid, instanceUid: currentInstance.uid },
        controller.signal
      )
      .then((blob) => {
        if (revoked) return undefined;
        return blob.arrayBuffer();
      })
      .then((arrayBuffer) => {
        if (revoked || !arrayBuffer) return;
        const bytes = new Uint8Array(arrayBuffer);
        const pdfMagic = [0x25, 0x50, 0x44, 0x46]; // %PDF
        let pdfStart = -1;
        for (let i = 0; i < bytes.length - 4; i += 1) {
          if (
            bytes[i] === pdfMagic[0] &&
            bytes[i + 1] === pdfMagic[1] &&
            bytes[i + 2] === pdfMagic[2] &&
            bytes[i + 3] === pdfMagic[3]
          ) {
            pdfStart = i;
            break;
          }
        }

        const explicitPdfSop =
          (currentInstance?.sopClass?.code || currentInstance?.sopClass) ===
          '1.2.840.10008.5.1.4.1.1.104.1';

        if (pdfStart === -1 && !explicitPdfSop) {
          // Payload is not a PDF binary (likely DICOM Image file under DOC modality)
          // Automatically fallback to Cornerstone 2D Image rendering
          setPdfBlobUrl(null);
          setPdfLoadError(false);
          setPdfLoading(false);
          setForceImageMode(true);
          return;
        }

        const pdfBlob =
          pdfStart !== -1
            ? new Blob([bytes.subarray(pdfStart)], { type: 'application/pdf' })
            : new Blob([arrayBuffer], { type: 'application/pdf' });

        const next = URL.createObjectURL(pdfBlob);
        if (pdfBlobUrlRef.current) URL.revokeObjectURL(pdfBlobUrlRef.current);
        pdfBlobUrlRef.current = next;
        setPdfBlobUrl(next);
        setPdfLoadError(false);
        setPdfLoading(false);
      })
      .catch((err) => {
        if (!revoked) {
          console.warn('[DICOM Viewer] Encapsulated PDF fetch failed:', err);
          if (pdfBlobUrlRef.current) {
            URL.revokeObjectURL(pdfBlobUrlRef.current);
            pdfBlobUrlRef.current = null;
          }
          setPdfBlobUrl(null);
          setPdfLoadError(true);
          setPdfLoading(false);
        }
      });

    return () => {
      revoked = true;
      controller.abort();
      cleanup();
    };
  }, [open, isEncapsulatedPdf, studyUid, seriesUid, currentInstance?.uid, client]);

  // Reset layout mode to single stack on series change
  useEffect(() => {
    setLayoutMode('single');
  }, [seriesUid]);

  // 1. Initialize Cornerstone
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    let active = true;
    const init = async () => {
      try {
        configureCornerstoneAuth({
          withCredentials: client.withCredentials ?? true,
          getHeaders: client.getAuthHeaders,
        });
        await initCornerstone();
        if (active) setCsInitialized(true);
      } catch (err) {
        console.error('Cornerstone init error:', err);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [open, client]);

  // 2. Construct image IDs directly from study series instances using WADO-URI
  const imageIds = useMemo(() => {
    if (
      !csInitialized ||
      !open ||
      !studyUid ||
      !seriesUid ||
      !instances.length ||
      isEncapsulatedPdf
    ) {
      return [];
    }
    const dicomBaseURL =
      baseURL.startsWith('http') || baseURL.startsWith('//')
        ? baseURL
        : `${window.location.protocol}//${window.location.host}${baseURL}`;

    return instances.map((inst: any) => {
      const instUid = inst.uid;
      return `wadouri:${dicomBaseURL}/imaging-study/dicom?studyUid=${studyUid}&seriesUid=${seriesUid}&instanceUid=${instUid}`;
    });
  }, [csInitialized, open, studyUid, seriesUid, instances, baseURL, isEncapsulatedPdf]);

  // Auto-resize and render to prevent black screens caused by Dialog transition animations resizing the container
  useEffect(() => {
    if (open && csInitialized && imageIds.length > 0) {
      // Dialog transition animations resize the container, so re-render a few times.
      const resizeAndRender = () => {
        const engine = getRenderingEngine(engineId);
        if (engine) {
          engine.resize(true);
          engine.render();
        }
      };
      const timers = [150, 400, 800].map((ms) => setTimeout(resizeAndRender, ms));

      return () => timers.forEach(clearTimeout);
    }
    return undefined;
  }, [open, csInitialized, imageIds, layoutMode]);

  // 3. Set up Cornerstone Viewport and Tools for 2D Stack
  useEffect(() => {
    if (
      !csInitialized ||
      !open ||
      layoutMode !== 'single' ||
      imageIds.length === 0 ||
      !viewportRef.current ||
      isEncapsulatedPdf
    ) {
      return undefined;
    }

    const renderingEngineId = engineId;
    const viewportId = stackViewportId;

    let renderingEngine = getRenderingEngine(renderingEngineId);
    if (!renderingEngine) {
      renderingEngine = new RenderingEngine(renderingEngineId);
    }

    const viewportInput = {
      viewportId,
      type: Enums.ViewportType.STACK,
      element: viewportRef.current,
      defaultOptions: {
        background: [0, 0, 0] as [number, number, number],
      },
    };

    renderingEngine.enableElement(viewportInput);
    const viewport = renderingEngine.getViewport(viewportId) as any;

    // Set stack and select active instance index
    const startIndex = instanceIndex >= 0 && instanceIndex < imageIds.length ? instanceIndex : 0;
    viewport.setStack(imageIds, startIndex).then(() => {
      viewport.render();
    });

    // Configure tools
    let toolGroup = ToolGroupManager.getToolGroup(toolGroupId);
    if (!toolGroup) {
      toolGroup = ToolGroupManager.createToolGroup(toolGroupId);
      if (!toolGroup) return undefined;
      toolGroup.addTool(WindowLevelTool.toolName);
      toolGroup.addTool(PanTool.toolName);
      toolGroup.addTool(ZoomTool.toolName);
      toolGroup.addTool(StackScrollTool.toolName);
    }

    toolGroup.addViewport(viewportId, renderingEngineId);

    // Set Tool bindings
    toolGroup.setToolActive(WindowLevelTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Primary }],
    });
    toolGroup.setToolActive(PanTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Secondary }],
    });
    toolGroup.setToolActive(ZoomTool.toolName, {
      bindings: [
        {
          mouseButton: csToolsEnums.MouseBindings.Primary,
          modifierKey: csToolsEnums.KeyboardBindings.Shift,
        },
      ],
    });
    toolGroup.setToolActive(StackScrollTool.toolName);

    // Event listener to sync Cornerstone image changes back to React state
    const handleNewImage = (evt: any) => {
      const { imageId } = evt.detail;
      const index = imageIds.indexOf(imageId);
      if (index !== -1 && index !== instanceIndex) {
        onInstanceChange(index);
      }
    };

    const element = viewportRef.current;
    element.addEventListener(Enums.Events.STACK_NEW_IMAGE, handleNewImage);

    return () => {
      element.removeEventListener(Enums.Events.STACK_NEW_IMAGE, handleNewImage);
      if (toolGroup) {
        toolGroup.removeViewports(renderingEngineId, viewportId);
      }
      if (renderingEngine) {
        renderingEngine.disableElement(viewportId);
      }
    };
  }, [csInitialized, open, layoutMode, imageIds, instanceIndex, onInstanceChange, refreshKey]);

  // 4. Update stack viewport when instance index changes externally
  useEffect(() => {
    if (!csInitialized || !open || layoutMode !== 'single' || imageIds.length === 0) {
      return undefined;
    }
    const renderingEngine = getRenderingEngine(engineId);
    if (!renderingEngine) {
      return undefined;
    }
    const viewport = renderingEngine.getViewport(stackViewportId) as any;
    if (viewport) {
      const currentIndex = viewport.getCurrentImageIdIndex();
      if (currentIndex !== instanceIndex && instanceIndex >= 0 && instanceIndex < imageIds.length) {
        viewport.setImageIdIndex(instanceIndex);
      }
    }
    return undefined;
  }, [instanceIndex, imageIds, csInitialized, open, layoutMode]);

  const title = study ? study.description || `ImagingStudy ${studyUid || ''}` : 'Viewer';

  // Series sidebar content (shared between desktop sidebar and mobile drawer)
  const seriesSidebarContent = (
    <>
      <Typography variant="subtitle2" sx={{ mb: 2 }}>
        {t('dicom.series', 'Series')}
      </Typography>
      <Stack spacing={1.5}>
        {Array.isArray(study?.series) && study.series.length ? (
          study.series.map((s: any, i: number) => {
            const isActive = seriesIndex === i;
            const thumb = seriesThumbnails[i];
            return (
              <ButtonBase
                key={s.uid || i}
                onClick={() => {
                  onSeriesChange(i);
                  if (isMobile) setSeriesDrawerOpen(false);
                }}
                sx={(thm) => ({
                  display: 'flex',
                  width: '100%',
                  textAlign: 'left',
                  borderRadius: 1,
                  border: `1px solid ${isActive ? thm.palette.primary.main : thm.palette.divider}`,
                  padding: thm.spacing(1),
                  gap: thm.spacing(1.5),
                  bgcolor: isActive ? thm.palette.action.selected : 'background.paper',
                  boxShadow: isActive ? iceShadow(thm, 'md') : 'none',
                  '&:hover': {
                    bgcolor: isActive ? thm.palette.action.selected : thm.palette.action.hover,
                  },
                })}
              >
                <Box
                  sx={{
                    width: isMobile ? 60 : 80,
                    height: isMobile ? 60 : 80,
                    borderRadius: 1,
                    overflow: 'hidden',
                    bgcolor: 'black',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {(() => {
                    const isSeriesPdf =
                      (typeof s.modality === 'object' ? s.modality?.code : s.modality) === 'DOC' ||
                      s.instance?.[0]?.sopClass?.code === '1.2.840.10008.5.1.4.1.1.104.1' ||
                      s.instance?.[0]?.sopClass === '1.2.840.10008.5.1.4.1.1.104.1';
                    if (isSeriesPdf) {
                      return (
                        <Box
                          sx={{
                            color: 'primary.main',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                            <polyline points="14 2 14 8 20 8" />
                            <path d="M10 13H8v5" />
                            <path d="M8 15h2" />
                            <path d="M13 13h1.5a1.5 1.5 0 0 1 0 3H13v2" />
                            <path d="M17 13h3" />
                          </svg>
                          <Typography
                            variant="caption"
                            sx={{ fontSize: '0.65rem', fontWeight: 'bold', mt: 0.25 }}
                          >
                            PDF
                          </Typography>
                        </Box>
                      );
                    }
                    if (thumb) {
                      return (
                        <img
                          src={thumb}
                          alt={s.description || s.uid || `Series ${i + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      );
                    }
                    if (s.instance?.[0]?.uid && csInitialized) {
                      return (
                        <DicomThumbnail
                          studyUid={studyUid}
                          seriesUid={s.uid}
                          instanceUid={s.instance[0].uid}
                          baseURL={baseURL}
                        />
                      );
                    }
                    return <Skeleton variant="rectangular" width="100%" height="100%" />;
                  })()}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap>
                    {s.description || t('dicom.noDescription', 'No Description')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {s.instance?.length || 0} {t('dicom.instancesCount', 'instances')}
                  </Typography>
                  {s.modality && (
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 'bold', color: 'primary.main' }}
                    >
                      {typeof s.modality === 'object' ? s.modality?.code : s.modality}
                    </Typography>
                  )}
                </Box>
              </ButtonBase>
            );
          })
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t('dicom.noSeriesData', 'No series data')}
          </Typography>
        )}
      </Stack>

      {!isMobile && (
        <Box
          sx={{
            mt: 3,
            p: 1.5,
            borderRadius: 1,
            bgcolor: (thm) => tone(thm, 'info', 'lighter'),
            color: (thm) => tone(thm, 'info', 'darker'),
          }}
        >
          <Typography variant="caption" sx={{ display: 'block', fontWeight: 'bold', mb: 0.5 }}>
            {t('dicom.controls', 'Controls:')}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block' }}>
            • {t('dicom.controlsWindowLevel', 'Drag Left Click: Window / Level')}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block' }}>
            • {t('dicom.controlsPan', 'Drag Right Click: Pan')}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block' }}>
            • {t('dicom.controlsZoom', 'Shift + Drag Left Click: Zoom')}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block' }}>
            • {t('dicom.controlsScroll', 'Scroll Wheel: Slice Navigate / Scroll')}
          </Typography>
        </Box>
      )}
    </>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      fullScreen={isMobile}
      maxWidth="xl"
      PaperProps={{
        sx: {
          ...(!isMobile && {
            maxHeight: '95vh',
            height: '95vh',
          }),
        },
      }}
    >
      <DialogTitle sx={{ py: isMobile ? 1 : 2, px: isMobile ? 1.5 : 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ gap: 1 }}>
          {isMobile ? (
            <>
              <IconButton size="small" onClick={onClose} sx={{ color: 'text.primary' }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </IconButton>
              <Typography variant="subtitle2" noWrap sx={{ flex: 1, mx: 0.5 }}>
                {title}
              </Typography>
              <Stack direction="row" spacing={0.5}>
                <Button
                  variant={layoutMode === 'single' ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => setLayoutMode('single')}
                  sx={{ minWidth: 0, px: 1, fontSize: '0.7rem' }}
                >
                  {t('dicom.mode2dShort', '2D')}
                </Button>
                <Button
                  variant={layoutMode === 'mpr' ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => setLayoutMode('mpr')}
                  disabled={imageIds.length === 0}
                  sx={{ minWidth: 0, px: 1, fontSize: '0.7rem' }}
                >
                  {t('dicom.modeMprShort', 'MPR')}
                </Button>
                <IconButton
                  size="small"
                  onClick={() => setRefreshKey((prev) => prev + 1)}
                  disabled={imageIds.length === 0}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="23 4 23 10 17 10" />
                    <polyline points="1 20 1 14 7 14" />
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                  </svg>
                </IconButton>
              </Stack>
            </>
          ) : (
            <>
              <Typography variant="h6">{title}</Typography>
              <Stack direction="row" spacing={1}>
                <Button
                  variant={layoutMode === 'single' ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => setLayoutMode('single')}
                >
                  {t('dicom.mode2dStack', '2D Stack')}
                </Button>
                <Button
                  variant={layoutMode === 'mpr' ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => setLayoutMode('mpr')}
                  disabled={imageIds.length === 0}
                >
                  {t('dicom.modeMprView', 'MPR View')}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setRefreshKey((prev) => prev + 1)}
                  disabled={imageIds.length === 0}
                >
                  {t('viewer.refresh', 'Refresh')}
                </Button>
                <Button size="small" onClick={onClose}>
                  {t('common.close', 'Close')}
                </Button>
              </Stack>
            </>
          )}
        </Stack>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{
          height: isMobile ? 'calc(100vh - 56px)' : 'calc(95vh - 64px)',
          overflow: 'hidden',
          p: 0,
        }}
      >
        <Box sx={{ display: 'flex', height: '100%', position: 'relative' }}>
          {/* Desktop Sidebar */}
          {!isMobile && (
            <Box
              sx={{
                width: 280,
                borderRight: 1,
                borderColor: 'divider',
                p: 2,
                overflowY: 'auto',
                bgcolor: neutralBg,
              }}
            >
              {seriesSidebarContent}
            </Box>
          )}

          {/* Mobile Series Drawer */}
          {isMobile && (
            <Drawer
              anchor="bottom"
              open={seriesDrawerOpen}
              onClose={() => setSeriesDrawerOpen(false)}
              PaperProps={{
                sx: {
                  maxHeight: '65vh',
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                  px: 2,
                  pt: 1.5,
                  pb: 2,
                },
              }}
            >
              {/* Drag handle */}
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
                <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: 'grey.400' }} />
              </Box>
              {seriesSidebarContent}
            </Drawer>
          )}

          {/* Viewer Area */}
          <Box
            sx={{
              flex: 1,
              position: 'relative',
              bgcolor: 'black',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            {!csInitialized && layoutMode === 'single' && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 10,
                  textAlign: 'center',
                }}
              >
                <Skeleton
                  variant="rectangular"
                  width={isMobile ? 250 : 400}
                  height={isMobile ? 250 : 400}
                  sx={{ bgcolor: 'grey.800' }}
                />
                <Typography variant="body2" sx={{ mt: 2, color: 'white' }}>
                  {t('dicom.streamingImages', 'Streaming DICOM Web images...')}
                </Typography>
              </Box>
            )}

            {loadingError && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 10,
                  textAlign: 'center',
                  px: 2,
                }}
              >
                <Typography variant="body2" sx={{ color: 'error.main', mb: 2 }}>
                  {loadingError}
                </Typography>
              </Box>
            )}

            {isEncapsulatedPdf ? (
              pdfBlobUrl ? (
                <iframe
                  src={pdfBlobUrl}
                  title="Encapsulated DICOM PDF"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 0,
                    zIndex: 5,
                    background: '#fff',
                  }}
                />
              ) : (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 5,
                    bgcolor: '#1a1a1a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    gap: 1.5,
                  }}
                >
                  {pdfLoadError ? (
                    <Typography
                      variant="body2"
                      sx={{ color: '#f44336', textAlign: 'center', px: 2 }}
                    >
                      {t('dicom.pdfLoadError', 'Gagal memuat Dokumen PDF Encapsulated DICOM.')}
                    </Typography>
                  ) : (
                    <>
                      <CircularProgress size={32} color="primary" />
                      <Typography variant="body2" sx={{ color: '#fff' }}>
                        {t('dicom.loadingPdf', 'Memuat Dokumen PDF...')}
                      </Typography>
                    </>
                  )}
                </Box>
              )
            ) : layoutMode === 'mpr' ? (
              <OrthogonalVolumeLayout
                key={mprReloadKey}
                onRequestReload={() => setMprReloadKey((k) => k + 1)}
                imageIds={imageIds}
                seriesInstanceUID={seriesUid || ''}
                onClose={() => setLayoutMode('single')}
                modality={
                  typeof series?.modality === 'object' ? series?.modality?.code : series?.modality
                }
                seriesDescription={series?.description}
              />
            ) : (
              /* Viewport DOM container */
              <div
                ref={viewportRef}
                style={{
                  width: '100%',
                  height: '100%',
                  outline: 'none',
                }}
              />
            )}

            {/* Overlay Info */}
            {layoutMode === 'single' && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: isMobile ? 56 : 16,
                  left: 16,
                  color: 'common.white',
                  pointerEvents: 'none',
                  textShadow: '1px 1px 2px black',
                  zIndex: 2,
                }}
              >
                <Typography variant="caption" display="block">
                  {(typeof series?.modality === 'object'
                    ? series?.modality?.code
                    : series?.modality) || ''}{' '}
                  | {series?.description || ''}
                </Typography>
                <Typography variant="caption" display="block">
                  {t('dicom.instance', 'Instance')}: {instanceIndex + 1} / {instances.length}
                </Typography>
              </Box>
            )}

            {/* Mobile: Floating Series Button */}
            {isMobile && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 10,
                }}
              >
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => setSeriesDrawerOpen(true)}
                  sx={{
                    borderRadius: 5,
                    px: 2.5,
                    py: 0.75,
                    backdropFilter: 'blur(8px)',
                    bgcolor: 'rgba(255,255,255,0.15)',
                    color: 'white',
                    border: '1px solid rgba(255,255,255,0.25)',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' },
                    fontSize: '0.75rem',
                    textTransform: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  }}
                >
                  {t('dicom.series', 'Series')} ({study?.series?.length || 0})
                </Button>
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
