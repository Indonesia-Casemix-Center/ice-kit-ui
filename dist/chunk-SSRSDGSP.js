import {
  Icon,
  extractStudyUidFromIdentifier,
  iceShadow,
  neutralBg,
  tone,
  useIceClient,
  useLabels
} from "./chunk-AEDJRXAY.js";

// src/integrated-viewer/emr-detail/components/dicom-viewer.tsx
import { useId, useRef as useRef2, useMemo as useMemo2, useState as useState2, useEffect as useEffect2 } from "react";
import { Enums as Enums4, RenderingEngine as RenderingEngine2, getRenderingEngine as getRenderingEngine3 } from "@cornerstonejs/core";
import {
  PanTool as PanTool3,
  ZoomTool as ZoomTool3,
  WindowLevelTool as WindowLevelTool3,
  StackScrollTool as StackScrollTool3,
  ToolGroupManager as ToolGroupManager2,
  Enums as csToolsEnums2
} from "@cornerstonejs/tools";
import Box2 from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Button2 from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import Drawer from "@mui/material/Drawer";
import Skeleton from "@mui/material/Skeleton";
import { useTheme as useTheme2 } from "@mui/material/styles";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton2 from "@mui/material/IconButton";
import Typography2 from "@mui/material/Typography";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import useMediaQuery2 from "@mui/material/useMediaQuery";
import CircularProgress2 from "@mui/material/CircularProgress";

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeLayout.tsx
import { Enums as Enums3 } from "@cornerstonejs/core";
import { useRef, useMemo, useState, useEffect, useCallback } from "react";
import { useTheme } from "@mui/material/styles";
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
  FormControlLabel
} from "@mui/material";

// src/integrated-viewer/emr-detail/components/volume/VolumeLoaderService.ts
import {
  cache,
  Enums,
  eventTarget,
  volumeLoader,
  cornerstoneStreamingImageVolumeLoader
} from "@cornerstonejs/core";
var VolumeLoaderService = class _VolumeLoaderService {
  constructor() {
    this.callbacks = /* @__PURE__ */ new Map();
    this.volumeLoaderRegistered = false;
    this.ensureVolumeLoader();
    this.setupEventListeners();
  }
  static getInstance() {
    if (!_VolumeLoaderService.instance) {
      _VolumeLoaderService.instance = new _VolumeLoaderService();
    }
    return _VolumeLoaderService.instance;
  }
  ensureVolumeLoader() {
    if (!this.volumeLoaderRegistered) {
      try {
        volumeLoader.registerUnknownVolumeLoader(cornerstoneStreamingImageVolumeLoader);
        this.volumeLoaderRegistered = true;
      } catch {
        this.volumeLoaderRegistered = true;
      }
    }
  }
  setupEventListeners() {
    eventTarget.addEventListener(Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, (evt) => {
      const { volumeId } = evt.detail;
      const detail = {
        volumeId,
        framesLoaded: evt.detail.framesLoaded || 0,
        framesTotal: evt.detail.framesTotal || 0,
        percentage: 100
      };
      this.notifyCallbacks(volumeId, detail);
      setTimeout(() => this.callbacks.delete(volumeId), 2e3);
    });
    eventTarget.addEventListener(Enums.Events.IMAGE_VOLUME_MODIFIED, (evt) => {
      const { volumeId, framesProcessed, numberOfFrames } = evt.detail || {};
      if (!volumeId || numberOfFrames == null || framesProcessed == null) return;
      const callbacks = this.callbacks.get(volumeId);
      if (!callbacks?.length) return;
      const pct = Math.min(99, Math.round(framesProcessed / Math.max(1, numberOfFrames) * 100));
      const detail = {
        volumeId,
        framesLoaded: framesProcessed,
        framesTotal: numberOfFrames,
        percentage: pct
      };
      callbacks.forEach((cb) => {
        try {
          cb(detail);
        } catch {
        }
      });
    });
  }
  notifyCallbacks(volumeId, detail) {
    const volumeCallbacks = this.callbacks.get(volumeId);
    if (volumeCallbacks) {
      volumeCallbacks.forEach((cb) => {
        try {
          cb(detail);
        } catch {
        }
      });
    }
  }
  /**
   * Creates and loads a Cornerstone Volume from a list of imageIds.
   * Do NOT call cache.purgeCache() before/during load — it cancels in-flight volume chunks
   * (see BaseStreamingImageVolume.successCallback when loadStatus.cancelled).
   */
  async createAndCacheVolume(volumeId, imageIds, onProgress) {
    this.ensureVolumeLoader();
    try {
      const cachedVolume = cache.getVolume(volumeId);
      if (cachedVolume) {
        if (onProgress) {
          onProgress({
            volumeId,
            framesLoaded: imageIds.length,
            framesTotal: imageIds.length,
            percentage: 100
          });
        }
        return cachedVolume;
      }
      if (onProgress) {
        const existing = this.callbacks.get(volumeId) || [];
        this.callbacks.set(volumeId, [...existing, onProgress]);
      }
      const volume = await volumeLoader.createAndCacheVolume(volumeId, {
        imageIds
      });
      if (!volume) {
        throw new Error(`Failed to create volume for ID: ${volumeId}`);
      }
      volume.load();
      await this.waitUntilVolumeReady(volume, volumeId, imageIds.length);
      return volume;
    } catch (error) {
      console.error(`[VolumeLoader] Error loading volume ${volumeId}:`, error);
      this.callbacks.delete(volumeId);
      throw error;
    }
  }
  waitUntilVolumeReady(volume, volumeId, _totalFrames) {
    return new Promise((resolve, reject) => {
      if (volume.loadStatus?.loaded) {
        resolve();
        return;
      }
      const maxWaitMs = 3e5;
      const start = Date.now();
      let settled = false;
      const finish = (fn) => {
        if (settled) return;
        settled = true;
        clearInterval(poll);
        eventTarget.removeEventListener(Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, onCompleted);
        eventTarget.removeEventListener(Enums.Events.VOLUME_LOADED_FAILED, onFailed);
        fn();
      };
      const onCompleted = (evt) => {
        if (evt.detail?.volumeId === volumeId) {
          finish(() => resolve());
        }
      };
      const onFailed = (evt) => {
        if (evt.detail?.volumeId === volumeId) {
          finish(() => reject(new Error(evt.detail?.error?.message || "MPR: volume load failed")));
        }
      };
      const poll = setInterval(() => {
        if (volume.loadStatus?.loaded) {
          finish(() => resolve());
          return;
        }
        if (Date.now() - start > maxWaitMs) {
          finish(() => reject(new Error("MPR: volume load timed out")));
        }
      }, 200);
      eventTarget.addEventListener(Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, onCompleted);
      eventTarget.addEventListener(Enums.Events.VOLUME_LOADED_FAILED, onFailed);
    });
  }
  hasVolume(volumeId) {
    return !!cache.getVolume(volumeId);
  }
  purgeVolume(volumeId) {
    try {
      cache.removeVolumeLoadObject(volumeId);
    } catch {
    }
    this.callbacks.delete(volumeId);
  }
};

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeViewportManager.ts
import {
  Enums as Enums2,
  RenderingEngine,
  getRenderingEngine as getRenderingEngine2,
  setVolumesForViewports
} from "@cornerstonejs/core";

// src/integrated-viewer/emr-detail/components/volume/VolumeToolManager.ts
import { getRenderingEngine } from "@cornerstonejs/core";
import {
  addTool,
  PanTool,
  ZoomTool,
  LengthTool,
  synchronizers,
  CrosshairsTool,
  WindowLevelTool,
  StackScrollTool,
  ToolGroupManager,
  SynchronizerManager,
  Enums as csToolsEnums
} from "@cornerstonejs/tools";

// src/integrated-viewer/emr-detail/components/volume/types.ts
var VOLUME_TOOL_GROUP_ID = "volumeToolGroup";
var ORTHO_VIEWPORTS = {
  AXIAL: "VOLUME_ORTHO_AXIAL",
  SAGITTAL: "VOLUME_ORTHO_SAGITTAL",
  CORONAL: "VOLUME_ORTHO_CORONAL"
};
var ORTHO_VIEWPORT_REFERENCE_COLORS = {
  [ORTHO_VIEWPORTS.AXIAL]: "rgb(0, 229, 255)",
  [ORTHO_VIEWPORTS.SAGITTAL]: "rgb(118, 255, 3)",
  [ORTHO_VIEWPORTS.CORONAL]: "rgb(255, 234, 0)"
};

// src/integrated-viewer/emr-detail/components/volume/VolumeToolManager.ts
var { createVOISynchronizer, createSlabThicknessSynchronizer } = synchronizers;
function safeAddTool(tool) {
  try {
    addTool(tool);
  } catch {
  }
}
var VolumeToolManager = class {
  constructor(toolGroupId, renderingEngineId = "") {
    this.toolGroupId = toolGroupId;
    this.renderingEngineId = renderingEngineId;
    this.voiSyncId = `${toolGroupId}_voi_sync`;
    this.slabSyncId = `${toolGroupId}_slab_sync`;
  }
  initialize(viewportIds) {
    [WindowLevelTool, PanTool, ZoomTool, CrosshairsTool, StackScrollTool, LengthTool].forEach(
      safeAddTool
    );
    SynchronizerManager.destroySynchronizer(this.voiSyncId);
    SynchronizerManager.destroySynchronizer(this.slabSyncId);
    let toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (toolGroup) {
      try {
        ToolGroupManager.destroyToolGroup(this.toolGroupId);
      } catch {
      }
    }
    toolGroup = ToolGroupManager.createToolGroup(this.toolGroupId);
    if (!toolGroup) {
      throw new Error("Failed to create volume tool group");
    }
    if (!this.renderingEngineId) {
      throw new Error("VolumeToolManager: renderingEngineId is required for MPR tool group");
    }
    viewportIds.forEach((id) => {
      toolGroup.addViewport(id, this.renderingEngineId);
    });
    const getReferenceLineColor = (viewportId) => ORTHO_VIEWPORT_REFERENCE_COLORS[viewportId] ?? "rgb(0, 200, 0)";
    const getReferenceLineControllable = (_viewportId) => true;
    const getReferenceLineDraggableRotatable = (_viewportId) => true;
    const getReferenceLineSlabThicknessControlsOn = (_viewportId) => true;
    const isMobile = typeof window !== "undefined" && window.matchMedia("(any-pointer:coarse)").matches;
    toolGroup.addTool(WindowLevelTool.toolName);
    toolGroup.addTool(PanTool.toolName);
    toolGroup.addTool(ZoomTool.toolName);
    toolGroup.addTool(StackScrollTool.toolName);
    toolGroup.addTool(LengthTool.toolName);
    toolGroup.addTool(CrosshairsTool.toolName, {
      getReferenceLineColor,
      getReferenceLineControllable,
      getReferenceLineDraggableRotatable,
      getReferenceLineSlabThicknessControlsOn,
      mobile: {
        enabled: isMobile,
        opacity: 0.8,
        handleRadius: 9
      }
    });
    toolGroup.setToolActive(CrosshairsTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Primary }]
    });
    toolGroup.setToolActive(WindowLevelTool.toolName, {
      bindings: [
        {
          mouseButton: csToolsEnums.MouseBindings.Primary,
          modifierKey: csToolsEnums.KeyboardBindings.Shift
        }
      ]
    });
    toolGroup.setToolActive(ZoomTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Secondary }]
    });
    toolGroup.setToolActive(PanTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Auxiliary }]
    });
    toolGroup.setToolActive(StackScrollTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Wheel }]
    });
    toolGroup.setToolPassive(LengthTool.toolName);
    if (viewportIds.length > 1 && this.renderingEngineId) {
      try {
        const voiSync = createVOISynchronizer(this.voiSyncId, {
          syncInvertState: true,
          syncColormap: true
        });
        viewportIds.forEach((id) => {
          voiSync.add({ renderingEngineId: this.renderingEngineId, viewportId: id });
        });
      } catch (e) {
        console.warn("[VolumeToolManager] VOI synchronizer failed:", e);
      }
    }
    if (viewportIds.length > 1 && this.renderingEngineId) {
      try {
        const slabSync = createSlabThicknessSynchronizer(this.slabSyncId);
        viewportIds.forEach((id) => {
          slabSync.add({ renderingEngineId: this.renderingEngineId, viewportId: id });
        });
        slabSync.setEnabled(false);
      } catch (e) {
        console.warn("[VolumeToolManager] Slab thickness synchronizer failed:", e);
      }
    }
  }
  setSlabThicknessSyncEnabled(enabled) {
    const sync = SynchronizerManager.getSynchronizer(this.slabSyncId);
    sync?.setEnabled(enabled);
  }
  setCrosshairsSlabBlendMode(blendMode) {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    const crosshairsInstance = toolGroup.getToolInstance(CrosshairsTool.toolName);
    if (!crosshairsInstance) return;
    const oldConfiguration = crosshairsInstance.configuration || {};
    crosshairsInstance.configuration = {
      ...oldConfiguration,
      slabThicknessBlendMode: blendMode
    };
    toolGroup.viewportsInfo.forEach(
      ({ viewportId, renderingEngineId }) => {
        const renderingEngine = getRenderingEngine(renderingEngineId);
        if (!renderingEngine) return;
        const viewport = renderingEngine.getViewport(viewportId);
        viewport?.setBlendMode?.(blendMode);
        viewport?.render?.();
      }
    );
  }
  setActiveToolWindowLevel() {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    toolGroup.setToolActive(WindowLevelTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Primary }]
    });
    toolGroup.setToolPassive(CrosshairsTool.toolName);
  }
  setActiveToolCrosshairs() {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    toolGroup.setToolActive(CrosshairsTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Primary }]
    });
    toolGroup.setToolActive(WindowLevelTool.toolName, {
      bindings: [
        {
          mouseButton: csToolsEnums.MouseBindings.Primary,
          modifierKey: csToolsEnums.KeyboardBindings.Shift
        }
      ]
    });
  }
  resetCrosshairs() {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    const inst = toolGroup.getToolInstance(CrosshairsTool.toolName);
    inst?.resetCrosshairs?.();
  }
  destroy() {
    SynchronizerManager.destroySynchronizer(this.voiSyncId);
    SynchronizerManager.destroySynchronizer(this.slabSyncId);
    try {
      ToolGroupManager.destroyToolGroup(this.toolGroupId);
    } catch {
    }
  }
};

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeViewportManager.ts
var OrthogonalVolumeViewportManager = class {
  constructor(renderingEngineId) {
    this.renderingEngine = null;
    this.renderingEngineId = renderingEngineId;
    this.toolManager = new VolumeToolManager(
      `${VOLUME_TOOL_GROUP_ID}_${renderingEngineId}`,
      renderingEngineId
    );
  }
  initialize(elements) {
    const existing = getRenderingEngine2(this.renderingEngineId);
    if (existing) {
      try {
        existing.destroy();
      } catch {
      }
    }
    this.renderingEngine = new RenderingEngine(this.renderingEngineId);
    const viewportConfigs = [
      {
        viewportId: ORTHO_VIEWPORTS.AXIAL,
        type: Enums2.ViewportType.ORTHOGRAPHIC,
        element: elements.axial,
        defaultOptions: {
          orientation: Enums2.OrientationAxis.AXIAL,
          background: [0, 0, 0]
        }
      },
      {
        viewportId: ORTHO_VIEWPORTS.SAGITTAL,
        type: Enums2.ViewportType.ORTHOGRAPHIC,
        element: elements.sagittal,
        defaultOptions: {
          orientation: Enums2.OrientationAxis.SAGITTAL,
          background: [0, 0, 0]
        }
      },
      {
        viewportId: ORTHO_VIEWPORTS.CORONAL,
        type: Enums2.ViewportType.ORTHOGRAPHIC,
        element: elements.coronal,
        defaultOptions: {
          orientation: Enums2.OrientationAxis.CORONAL,
          background: [0, 0, 0]
        }
      }
    ];
    this.renderingEngine.setViewports(viewportConfigs);
    this.toolManager.initialize(viewportConfigs.map((c) => c.viewportId));
  }
  async setVolume(volumeId) {
    if (!this.renderingEngine) throw new Error("Rendering engine not initialized");
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    await setVolumesForViewports(this.renderingEngine, [{ volumeId }], viewportIds);
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      viewport?.resetCamera?.({
        resetPan: true,
        resetZoom: true,
        resetToCenter: true,
        resetRotation: true
      });
    });
    this.toolManager.resetCrosshairs();
    this.renderingEngine.renderViewports(viewportIds);
  }
  setWindowLevel(windowWidth, windowCenter) {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      if (viewport?.setProperties) {
        const lower = windowCenter - windowWidth / 2;
        const upper = windowCenter + windowWidth / 2;
        viewport.setProperties({ voiRange: { lower, upper } });
      }
    });
    this.renderingEngine.renderViewports(viewportIds);
  }
  setBlendMode(blendMode) {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      viewport?.setBlendMode?.(blendMode);
    });
    this.renderingEngine.renderViewports(viewportIds);
  }
  setSlabThickness(thickness) {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      if (viewport?.setSlabThickness) {
        viewport.setSlabThickness(thickness);
      }
    });
    this.renderingEngine.renderViewports(viewportIds);
  }
  setSlabThicknessSyncEnabled(enabled) {
    this.toolManager.setSlabThicknessSyncEnabled(enabled);
  }
  setCrosshairsSlabBlendMode(blendMode) {
    this.toolManager.setCrosshairsSlabBlendMode(blendMode);
  }
  setActiveTool(tool) {
    if (tool === "crosshairs") {
      this.toolManager.setActiveToolCrosshairs();
    } else {
      this.toolManager.setActiveToolWindowLevel();
    }
  }
  resetViewports() {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id);
      viewport?.resetCamera?.({
        resetPan: true,
        resetZoom: true,
        resetToCenter: true,
        resetRotation: true
      });
    });
    this.toolManager.resetCrosshairs();
    this.renderingEngine.renderViewports(viewportIds);
  }
  destroy() {
    this.toolManager.destroy();
    if (this.renderingEngine) {
      try {
        this.renderingEngine.destroy();
      } catch {
      }
      this.renderingEngine = null;
    }
  }
};

// src/integrated-viewer/emr-detail/components/volume/mpr-window-level.ts
function hasDicomWindowInMetadata(metadata) {
  return parseDicomWindow(metadata ?? void 0) !== null;
}
function parseDicomWindow(metadata) {
  if (!metadata) return null;
  const rawWC = metadata?.["00281050"]?.Value?.[0];
  const rawWW = metadata?.["00281051"]?.Value?.[0];
  const wc = rawWC != null ? Number(rawWC) : NaN;
  const ww = rawWW != null ? Number(rawWW) : NaN;
  if (!Number.isFinite(wc) || !Number.isFinite(ww) || ww <= 0) return null;
  return { ww, wc };
}
function getInitialMprWindowLevel(modality, firstInstanceMetadata, seriesDescription) {
  const fromTags = parseDicomWindow(firstInstanceMetadata ?? void 0);
  if (fromTags) {
    return {
      windowWidth: fromTags.ww,
      windowCenter: fromTags.wc,
      presetName: "DICOM"
    };
  }
  const mod = (modality || "").toUpperCase();
  const desc = (seriesDescription || "").toLowerCase();
  if (mod === "MR") {
    if (/\bt1\b|t1\s|spgr|mprage|vibe|ffe\b/i.test(desc)) {
      return { windowWidth: 1e3, windowCenter: 500, presetName: "MR T1" };
    }
    if (/\bt2\b|flair\b|pd\b|dw\b|adc\b|swi\b|gre\b/i.test(desc)) {
      return { windowWidth: 1500, windowCenter: 750, presetName: "MR T2" };
    }
    return { windowWidth: 1500, windowCenter: 750, presetName: "MR T2" };
  }
  if (mod === "CT") {
    if (/\blung\b|thorax|chest|pulm/i.test(desc)) {
      return { windowWidth: 1500, windowCenter: -600, presetName: "CT Lung" };
    }
    if (/\bbrain\b|kepala|head|skull|cran/i.test(desc)) {
      return { windowWidth: 80, windowCenter: 40, presetName: "CT Brain" };
    }
    if (/\bbone\b|skeletal|spine\s*ct/i.test(desc)) {
      return { windowWidth: 2e3, windowCenter: 300, presetName: "CT Bone" };
    }
    if (/\bliver\b|hepat/i.test(desc)) {
      return { windowWidth: 150, windowCenter: 30, presetName: "CT Liver" };
    }
    if (/\bmediast/i.test(desc)) {
      return { windowWidth: 350, windowCenter: 50, presetName: "CT Mediastinum" };
    }
    return { windowWidth: 400, windowCenter: 50, presetName: "CT Abdomen" };
  }
  if (mod === "PT" || mod === "NM") {
    return { windowWidth: 5, windowCenter: 2.5, presetName: "Auto" };
  }
  return { windowWidth: 2e3, windowCenter: 400, presetName: "Auto" };
}

// src/integrated-viewer/emr-detail/components/volume/OrthogonalVolumeLayout.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var RENDERING_ENGINE_ID = "my-pacs-engine";
var WL_PRESETS = [
  { name: "DICOM", ww: 0, wc: 0 },
  { name: "CT Abdomen", ww: 400, wc: 50 },
  { name: "CT Brain", ww: 80, wc: 40 },
  { name: "CT Bone", ww: 2e3, wc: 300 },
  { name: "CT Lung", ww: 1500, wc: -600 },
  { name: "CT Mediastinum", ww: 350, wc: 50 },
  { name: "CT Liver", ww: 150, wc: 30 },
  { name: "MR T1", ww: 1e3, wc: 500 },
  { name: "MR T2", ww: 1500, wc: 750 },
  { name: "Auto", ww: 0, wc: 0 }
];
var OrthogonalVolumeLayout = ({
  imageIds,
  seriesInstanceUID,
  onClose,
  onRequestReload,
  modality = null,
  firstInstanceMetadata = null,
  seriesDescription = null
}) => {
  const t = useLabels();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const axialRef = useRef(null);
  const sagittalRef = useRef(null);
  const coronalRef = useRef(null);
  const managerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState(null);
  const [isMipActive, setIsMipActive] = useState(false);
  const [slabThickness, setSlabThickness] = useState(10);
  const [slabThicknessSync, setSlabThicknessSync] = useState(false);
  const [slabProjection, setSlabProjection] = useState("mip");
  const [activeTool, setActiveTool] = useState("crosshairs");
  const [selectedPreset, setSelectedPreset] = useState(
    () => getInitialMprWindowLevel(modality, firstInstanceMetadata, seriesDescription).presetName
  );
  const dicomWlRef = useRef(null);
  const showDicomPreset = useMemo(
    () => hasDicomWindowInMetadata(firstInstanceMetadata),
    [firstInstanceMetadata]
  );
  const imageIdsKey = imageIds.join("");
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
          axial: axialRef.current,
          sagittal: sagittalRef.current,
          coronal: coronalRef.current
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
        if (wl.presetName === "DICOM") {
          dicomWlRef.current = { ww: wl.windowWidth, wc: wl.windowCenter };
        } else {
          dicomWlRef.current = null;
        }
        manager.setWindowLevel(wl.windowWidth, wl.windowCenter);
        setSelectedPreset(wl.presetName);
        setIsLoading(false);
      } catch (error) {
        if (!cancelled) {
          console.error("[OrthogonalVolumeLayout] Initialization failed:", error);
          setLoadError(error?.message || "Failed to load MPR volume");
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
    seriesDescription
  ]);
  useEffect(() => {
    managerRef.current?.setSlabThicknessSyncEnabled(slabThicknessSync);
  }, [slabThicknessSync]);
  useEffect(() => {
    const m = managerRef.current;
    if (!m || isLoading) return;
    if (!isMipActive) return;
    const blendMode = slabProjection === "mip" ? Enums3.BlendModes.MAXIMUM_INTENSITY_BLEND : slabProjection === "minip" ? Enums3.BlendModes.MINIMUM_INTENSITY_BLEND : Enums3.BlendModes.AVERAGE_INTENSITY_BLEND;
    m.setBlendMode(blendMode);
    m.setCrosshairsSlabBlendMode(blendMode);
  }, [isMipActive, slabProjection, isLoading]);
  const handleMipToggle = useCallback(
    (event) => {
      const active = event.target.checked;
      setIsMipActive(active);
      if (managerRef.current) {
        const blendMode = active ? slabProjection === "mip" ? Enums3.BlendModes.MAXIMUM_INTENSITY_BLEND : slabProjection === "minip" ? Enums3.BlendModes.MINIMUM_INTENSITY_BLEND : Enums3.BlendModes.AVERAGE_INTENSITY_BLEND : Enums3.BlendModes.COMPOSITE;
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
    (_, value) => {
      const thickness = value;
      setSlabThickness(thickness);
      if (managerRef.current && isMipActive) {
        managerRef.current.setSlabThickness(thickness);
      }
    },
    [isMipActive]
  );
  const handleToolChange = useCallback((tool) => {
    setActiveTool(tool);
    managerRef.current?.setActiveTool(tool);
  }, []);
  const handlePresetChange = useCallback(
    (presetName) => {
      setSelectedPreset(presetName);
      const m = managerRef.current;
      if (!m) return;
      if (presetName === "DICOM") {
        if (dicomWlRef.current) {
          m.setWindowLevel(dicomWlRef.current.ww, dicomWlRef.current.wc);
          return;
        }
        const fromTags = getInitialMprWindowLevel(
          modality,
          firstInstanceMetadata,
          seriesDescription
        );
        if (fromTags.presetName === "DICOM") {
          m.setWindowLevel(fromTags.windowWidth, fromTags.windowCenter);
        }
        return;
      }
      if (presetName === "Auto") {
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
  return /* @__PURE__ */ jsxs(
    Box,
    {
      sx: {
        width: "100%",
        height: "100%",
        bgcolor: "#0a0a0a",
        display: "flex",
        flexDirection: "column"
      },
      children: [
        /* @__PURE__ */ jsxs(
          Box,
          {
            sx: {
              px: 1.5,
              py: 0.75,
              bgcolor: "#1a1a1a",
              borderBottom: "1px solid #333",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: isMobile ? "nowrap" : "wrap",
              overflowX: isMobile ? "auto" : "visible",
              minHeight: 44,
              "&::-webkit-scrollbar": { height: 4 },
              "&::-webkit-scrollbar-thumb": { bgcolor: "#444", borderRadius: 2 }
            },
            children: [
              /* @__PURE__ */ jsx(
                Typography,
                {
                  variant: "caption",
                  sx: { color: "#4a9eff", fontWeight: "bold", fontSize: "0.75rem", flexShrink: 0 },
                  children: t("dicom.mprPlanesTitle", "MPR \u2013 Axial / Coronal / Sagittal")
                }
              ),
              /* @__PURE__ */ jsx(Divider, { orientation: "vertical", flexItem: true, sx: { borderColor: "#333" } }),
              /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 0.5 }, children: [
                /* @__PURE__ */ jsx(Tooltip, { title: t("dicom.tooltipCrosshairs", "Crosshairs (navigate MPR planes)"), children: /* @__PURE__ */ jsx(
                  IconButton,
                  {
                    size: "small",
                    onClick: () => handleToolChange("crosshairs"),
                    sx: {
                      width: 28,
                      height: 28,
                      color: activeTool === "crosshairs" ? "#4a9eff" : "#888",
                      bgcolor: activeTool === "crosshairs" ? "rgba(74,158,255,0.15)" : "transparent",
                      border: activeTool === "crosshairs" ? "1px solid rgba(74,158,255,0.4)" : "1px solid transparent",
                      "&:hover": { bgcolor: "rgba(74,158,255,0.1)" }
                    },
                    children: /* @__PURE__ */ jsx(Icon, { icon: "ic:round-gps-fixed", width: 16 })
                  }
                ) }),
                /* @__PURE__ */ jsx(
                  Tooltip,
                  {
                    title: t(
                      "dicom.tooltipWindowLevel",
                      "Window/Level (drag to adjust brightness/contrast)"
                    ),
                    children: /* @__PURE__ */ jsx(
                      IconButton,
                      {
                        size: "small",
                        onClick: () => handleToolChange("windowLevel"),
                        sx: {
                          width: 28,
                          height: 28,
                          color: activeTool === "windowLevel" ? "#ff9800" : "#888",
                          bgcolor: activeTool === "windowLevel" ? "rgba(255,152,0,0.15)" : "transparent",
                          border: activeTool === "windowLevel" ? "1px solid rgba(255,152,0,0.4)" : "1px solid transparent",
                          "&:hover": { bgcolor: "rgba(255,152,0,0.1)" }
                        },
                        children: /* @__PURE__ */ jsx(Icon, { icon: "ic:round-tune", width: 16 })
                      }
                    )
                  }
                ),
                /* @__PURE__ */ jsx(Tooltip, { title: t("dicom.tooltipResetViewports", "Reset All Viewports"), children: /* @__PURE__ */ jsx(
                  IconButton,
                  {
                    size: "small",
                    onClick: handleReset,
                    sx: {
                      width: 28,
                      height: 28,
                      color: "#888",
                      "&:hover": { color: "#4a9eff", bgcolor: "rgba(74,158,255,0.1)" }
                    },
                    children: /* @__PURE__ */ jsx(Icon, { icon: "ic:round-restart-alt", width: 16 })
                  }
                ) })
              ] }),
              /* @__PURE__ */ jsx(Divider, { orientation: "vertical", flexItem: true, sx: { borderColor: "#333" } }),
              /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
                /* @__PURE__ */ jsx(Typography, { variant: "caption", sx: { color: "#888", fontSize: "0.65rem", flexShrink: 0 }, children: "W/L:" }),
                /* @__PURE__ */ jsx(
                  Select,
                  {
                    value: selectedPreset,
                    onChange: (e) => handlePresetChange(e.target.value),
                    size: "small",
                    sx: {
                      height: 24,
                      fontSize: "0.7rem",
                      color: "#ccc",
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#444" },
                      "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#666" },
                      "& .MuiSelect-select": { py: 0, px: 1 },
                      "& .MuiSvgIcon-root": { color: "#888", fontSize: 16 }
                    },
                    children: WL_PRESETS.filter((p) => p.name !== "DICOM" || showDicomPreset).map((p) => /* @__PURE__ */ jsx(MenuItem, { value: p.name, sx: { fontSize: "0.75rem" }, children: p.name === "DICOM" ? t("dicom.presetDicomTags", "DICOM (study tags)") : p.name }, p.name))
                  }
                )
              ] }),
              /* @__PURE__ */ jsx(Divider, { orientation: "vertical", flexItem: true, sx: { borderColor: "#333" } }),
              /* @__PURE__ */ jsx(
                FormControlLabel,
                {
                  control: /* @__PURE__ */ jsx(
                    Switch,
                    {
                      size: "small",
                      checked: isMipActive,
                      onChange: handleMipToggle,
                      sx: {
                        "& .MuiSwitch-switchBase.Mui-checked": { color: "#4a9eff" },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                          bgcolor: "rgba(74,158,255,0.5)"
                        }
                      }
                    }
                  ),
                  label: /* @__PURE__ */ jsx(
                    Typography,
                    {
                      variant: "caption",
                      sx: { color: isMipActive ? "#4a9eff" : "#888", fontSize: "0.7rem" },
                      children: "MIP"
                    }
                  ),
                  sx: { m: 0 }
                }
              ),
              /* @__PURE__ */ jsx(
                FormControlLabel,
                {
                  control: /* @__PURE__ */ jsx(
                    Switch,
                    {
                      size: "small",
                      checked: slabThicknessSync,
                      onChange: (e) => setSlabThicknessSync(e.target.checked),
                      sx: {
                        "& .MuiSwitch-switchBase.Mui-checked": { color: "#ab47bc" },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                          bgcolor: "rgba(171,71,188,0.45)"
                        }
                      }
                    }
                  ),
                  label: /* @__PURE__ */ jsx(
                    Typography,
                    {
                      variant: "caption",
                      sx: { color: slabThicknessSync ? "#ce93d8" : "#888", fontSize: "0.7rem" },
                      children: t("dicom.syncSlab", "Sync slab")
                    }
                  ),
                  sx: { m: 0 }
                }
              ),
              isMipActive && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsxs(
                  Select,
                  {
                    value: slabProjection,
                    onChange: (e) => setSlabProjection(e.target.value),
                    size: "small",
                    sx: {
                      height: 24,
                      minWidth: 88,
                      fontSize: "0.68rem",
                      color: "#ccc",
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#444" },
                      "& .MuiSelect-select": { py: 0, px: 1 },
                      "& .MuiSvgIcon-root": { color: "#888", fontSize: 16 }
                    },
                    children: [
                      /* @__PURE__ */ jsx(MenuItem, { value: "mip", sx: { fontSize: "0.75rem" }, children: "MIP" }),
                      /* @__PURE__ */ jsx(MenuItem, { value: "minip", sx: { fontSize: "0.75rem" }, children: "MINIP" }),
                      /* @__PURE__ */ jsx(MenuItem, { value: "aip", sx: { fontSize: "0.75rem" }, children: "AIP" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, minWidth: 150 }, children: [
                  /* @__PURE__ */ jsxs(
                    Typography,
                    {
                      variant: "caption",
                      sx: { color: "#ccc", fontSize: "0.65rem", whiteSpace: "nowrap" },
                      children: [
                        "Slab: ",
                        slabThickness,
                        "mm"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    Slider,
                    {
                      size: "small",
                      value: slabThickness,
                      min: 1,
                      max: 100,
                      onChange: handleSlabChange,
                      sx: {
                        width: 100,
                        color: "#4a9eff",
                        "& .MuiSlider-track": { height: 2 },
                        "& .MuiSlider-rail": { height: 2, opacity: 0.3, bgcolor: "#555" },
                        "& .MuiSlider-thumb": { width: 12, height: 12 }
                      }
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsx(Box, { sx: { flex: 1 } }),
              isLoading ? /* @__PURE__ */ jsx(
                Chip,
                {
                  label: `${t("dicom.loading", "Loading")} ${Math.round(loadProgress)}%`,
                  size: "small",
                  sx: {
                    height: 20,
                    fontSize: "0.65rem",
                    bgcolor: "rgba(74,158,255,0.15)",
                    color: "#4a9eff",
                    border: "1px solid rgba(74,158,255,0.3)"
                  }
                }
              ) : /* @__PURE__ */ jsx(
                Chip,
                {
                  label: `\u25CF ${t("dicom.ready", "READY")}`,
                  size: "small",
                  sx: {
                    height: 20,
                    fontSize: "0.65rem",
                    bgcolor: "rgba(76,175,80,0.15)",
                    color: "#4caf50",
                    border: "1px solid rgba(76,175,80,0.3)"
                  }
                }
              ),
              onClose && /* @__PURE__ */ jsx(Tooltip, { title: t("dicom.tooltipCloseMpr", "Close MPR \u2013 return to Stack"), children: /* @__PURE__ */ jsx(
                IconButton,
                {
                  size: "small",
                  onClick: onClose,
                  sx: {
                    width: 24,
                    height: 24,
                    color: "#888",
                    "&:hover": { color: "#ff6b6b", bgcolor: "rgba(255,107,107,0.1)" }
                  },
                  children: /* @__PURE__ */ jsx(Icon, { icon: "ic:round-fit-screen", width: 16 })
                }
              ) })
            ]
          }
        ),
        isLoading && /* @__PURE__ */ jsx(
          LinearProgress,
          {
            variant: loadProgress > 0 ? "determinate" : "indeterminate",
            value: loadProgress,
            sx: {
              height: 2,
              bgcolor: "rgba(74,158,255,0.1)",
              "& .MuiLinearProgress-bar": { bgcolor: "#4a9eff" }
            }
          }
        ),
        loadError && /* @__PURE__ */ jsxs(
          Alert,
          {
            severity: "error",
            sx: {
              mx: 1,
              mt: 1,
              py: 0.5,
              fontSize: "0.75rem",
              bgcolor: "rgba(211,47,47,0.1)",
              color: "#ef9a9a"
            },
            action: onRequestReload ? /* @__PURE__ */ jsx(
              Button,
              {
                size: "small",
                sx: { color: "#ef9a9a", fontSize: "0.65rem" },
                onClick: onRequestReload,
                children: t("dicom.reload", "Reload")
              }
            ) : void 0,
            children: [
              t("dicom.mprLoadError", "MPR Load Error"),
              ": ",
              loadError
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          Box,
          {
            sx: {
              flex: 1,
              p: 0.5,
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              gap: 0.5,
              overflow: "hidden"
            },
            children: [
              /* @__PURE__ */ jsxs(
                Box,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    borderRadius: 0.5,
                    overflow: "hidden",
                    border: "1px solid #2a2a2a"
                  },
                  children: [
                    /* @__PURE__ */ jsx(Box, { sx: { position: "absolute", top: 6, left: 8, zIndex: 10, pointerEvents: "none" }, children: /* @__PURE__ */ jsx(
                      Chip,
                      {
                        label: t("dicom.axial", "AXIAL"),
                        size: "small",
                        sx: {
                          height: 18,
                          fontSize: "0.62rem",
                          fontWeight: "bold",
                          bgcolor: "rgba(0,229,255,0.15)",
                          color: "#00e5ff",
                          border: "1px solid rgba(0,229,255,0.3)"
                        }
                      }
                    ) }),
                    /* @__PURE__ */ jsx("div", { ref: axialRef, style: { width: "100%", height: "100%" } }),
                    isLoading && !loadError && /* @__PURE__ */ jsx(
                      Box,
                      {
                        sx: {
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "rgba(0,0,0,0.6)"
                        },
                        children: /* @__PURE__ */ jsx(CircularProgress, { size: 24, sx: { color: "#00e5ff" } })
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                Box,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    borderRadius: 0.5,
                    overflow: "hidden",
                    border: "1px solid #2a2a2a"
                  },
                  children: [
                    /* @__PURE__ */ jsx(Box, { sx: { position: "absolute", top: 6, left: 8, zIndex: 10, pointerEvents: "none" }, children: /* @__PURE__ */ jsx(
                      Chip,
                      {
                        label: t("dicom.sagittal", "SAGITTAL"),
                        size: "small",
                        sx: {
                          height: 18,
                          fontSize: "0.62rem",
                          fontWeight: "bold",
                          bgcolor: "rgba(118,255,3,0.15)",
                          color: "#76ff03",
                          border: "1px solid rgba(118,255,3,0.3)"
                        }
                      }
                    ) }),
                    /* @__PURE__ */ jsx("div", { ref: sagittalRef, style: { width: "100%", height: "100%" } }),
                    isLoading && !loadError && /* @__PURE__ */ jsx(
                      Box,
                      {
                        sx: {
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "rgba(0,0,0,0.6)"
                        },
                        children: /* @__PURE__ */ jsx(CircularProgress, { size: 24, sx: { color: "#76ff03" } })
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                Box,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    borderRadius: 0.5,
                    overflow: "hidden",
                    border: "1px solid #2a2a2a"
                  },
                  children: [
                    /* @__PURE__ */ jsx(Box, { sx: { position: "absolute", top: 6, left: 8, zIndex: 10, pointerEvents: "none" }, children: /* @__PURE__ */ jsx(
                      Chip,
                      {
                        label: t("dicom.coronal", "CORONAL"),
                        size: "small",
                        sx: {
                          height: 18,
                          fontSize: "0.62rem",
                          fontWeight: "bold",
                          bgcolor: "rgba(255,234,0,0.15)",
                          color: "#ffea00",
                          border: "1px solid rgba(255,234,0,0.3)"
                        }
                      }
                    ) }),
                    /* @__PURE__ */ jsx("div", { ref: coronalRef, style: { width: "100%", height: "100%" } }),
                    isLoading && !loadError && /* @__PURE__ */ jsx(
                      Box,
                      {
                        sx: {
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "rgba(0,0,0,0.6)"
                        },
                        children: /* @__PURE__ */ jsx(CircularProgress, { size: 24, sx: { color: "#ffea00" } })
                      }
                    )
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxs(Box, { sx: { px: 1.5, py: 0.5, borderTop: "1px solid #222", display: "flex", gap: 2 }, children: [
          /* @__PURE__ */ jsxs(Typography, { variant: "caption", sx: { color: "#555", fontSize: "0.62rem" }, children: [
            "\u{1F5B1}",
            " ",
            activeTool === "crosshairs" ? t(
              "dicom.bottomHintCrosshairs",
              "Left: Crosshairs \xB7 Shift+Left: W/L \xB7 Right: Zoom \xB7 Middle: Pan \xB7 Wheel: Scroll"
            ) : t(
              "dicom.bottomHintWindowLevel",
              "Left: W/L \xB7 Right: Zoom \xB7 Middle: Pan \xB7 Wheel: Scroll"
            )
          ] }),
          isMipActive && /* @__PURE__ */ jsxs(Typography, { variant: "caption", sx: { color: "#4a9eff", fontSize: "0.62rem" }, children: [
            "MIP ",
            slabThickness,
            "mm"
          ] })
        ] })
      ]
    }
  );
};

// src/integrated-viewer/utils/cornerstone-init.ts
import { metaData, imageLoader, volumeLoader as volumeLoader2, init as csRenderInit } from "@cornerstonejs/core";
import dicomImageLoader, { init as dicomImageLoaderInit } from "@cornerstonejs/dicom-image-loader";
import { cornerstoneStreamingImageVolumeLoader as cornerstoneStreamingImageVolumeLoader2 } from "@cornerstonejs/streaming-image-volume-loader";
import {
  addTool as addTool2,
  PanTool as PanTool2,
  ZoomTool as ZoomTool2,
  WindowLevelTool as WindowLevelTool2,
  StackScrollTool as StackScrollTool2,
  init as csToolsInit
} from "@cornerstonejs/tools";
var initialized = false;
var auth = { withCredentials: true };
function configureCornerstoneAuth(next) {
  auth = { ...auth, ...next };
}
function getTagValue(metadata, tag, defaultValue) {
  if (!metadata) return defaultValue;
  const entry = metadata[tag];
  if (!entry || !entry.Value || !Array.isArray(entry.Value) || entry.Value.length === 0) {
    return defaultValue;
  }
  return entry.Value;
}
function getTagValueSingle(metadata, tag, defaultValue) {
  const val = getTagValue(metadata, tag);
  return val && val.length > 0 ? val[0] : defaultValue;
}
function getTagValueSingleNumber(metadata, tag, defaultValue) {
  const val = getTagValue(metadata, tag);
  if (val && val.length > 0) {
    const num = Number(val[0]);
    return isNaN(num) ? defaultValue : num;
  }
  return defaultValue;
}
async function initCornerstone() {
  if (initialized) return;
  await csRenderInit();
  await csToolsInit();
  const maxWebWorkers = Math.max(
    navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4,
    1
  );
  dicomImageLoaderInit({
    maxWebWorkers,
    decodeConfig: {
      convertFloatPixelDataToInt: false
    },
    beforeSend(xhr) {
      xhr.withCredentials = auth.withCredentials;
      Object.entries(auth.getHeaders?.() ?? {}).forEach(([name, value]) => {
        xhr.setRequestHeader(name, value);
      });
    }
  });
  volumeLoader2.registerUnknownVolumeLoader(cornerstoneStreamingImageVolumeLoader2);
  volumeLoader2.registerVolumeLoader(
    "cornerstoneStreamingImageVolume",
    cornerstoneStreamingImageVolumeLoader2
  );
  addTool2(PanTool2);
  addTool2(ZoomTool2);
  addTool2(WindowLevelTool2);
  addTool2(StackScrollTool2);
  const loader = dicomImageLoader;
  if (loader.wadors && loader.wadors.loadImage) {
    imageLoader.registerImageLoader("wadors", loader.wadors.loadImage);
  }
  if (loader.wadouri && loader.wadouri.loadImage) {
    imageLoader.registerImageLoader("wadouri", loader.wadouri.loadImage);
  }
  metaData.addProvider((type, query) => {
    if (query.startsWith("wadouri:")) {
      return void 0;
    }
    try {
      let metadata = loader.wadors.metaDataManager.get(query);
      if (!metadata && !query.startsWith("wadors:")) {
        const queryWithWadors = `wadors:${query}`;
        metadata = loader.wadors.metaDataManager.get(queryWithWadors);
      }
      if (!metadata && query.startsWith("wadors:")) {
        const queryWithoutWadors = query.replace("wadors:", "");
        metadata = loader.wadors.metaDataManager.get(queryWithoutWadors);
      }
      if (type === "imagePixelModule") {
        const pixelDefaults = {
          samplesPerPixel: 1,
          photometricInterpretation: "MONOCHROME2",
          rows: 512,
          columns: 512,
          bitsAllocated: 16,
          bitsStored: 16,
          highBit: 15,
          pixelRepresentation: 0,
          windowCenter: 400,
          windowWidth: 2e3
        };
        if (!metadata) {
          return pixelDefaults;
        }
        const rawWC = getTagValue(metadata, "00281050", [void 0])[0];
        const rawWW = getTagValue(metadata, "00281051", [void 0])[0];
        const parsedWC = rawWC != null ? Number(rawWC) : void 0;
        const parsedWW = rawWW != null ? Number(rawWW) : void 0;
        const bitsStored = getTagValueSingleNumber(metadata, "00280101") ?? pixelDefaults.bitsStored;
        let finalWC = parsedWC;
        let finalWW = parsedWW;
        if (finalWC === void 0 || finalWW === void 0 || isNaN(finalWC) || isNaN(finalWW)) {
          if (bitsStored <= 8) {
            finalWC = 128;
            finalWW = 256;
          } else {
            finalWC = void 0;
            finalWW = void 0;
          }
        }
        return {
          samplesPerPixel: getTagValueSingleNumber(metadata, "00280002") ?? pixelDefaults.samplesPerPixel,
          photometricInterpretation: getTagValueSingle(metadata, "00280004") || pixelDefaults.photometricInterpretation,
          rows: getTagValueSingleNumber(metadata, "00280010") ?? pixelDefaults.rows,
          columns: getTagValueSingleNumber(metadata, "00280011") ?? pixelDefaults.columns,
          bitsAllocated: getTagValueSingleNumber(metadata, "00280100") ?? pixelDefaults.bitsAllocated,
          bitsStored,
          highBit: getTagValueSingleNumber(metadata, "00280102") ?? pixelDefaults.highBit,
          pixelRepresentation: getTagValueSingleNumber(metadata, "00280103") ?? pixelDefaults.pixelRepresentation,
          windowCenter: finalWC,
          windowWidth: finalWW
        };
      }
      if (type === "imagePlaneModule") {
        const planeDefaults = {
          columnCosines: [0, 1, 0],
          rowCosines: [1, 0, 0],
          imageOrientationPatient: [1, 0, 0, 0, 1, 0],
          imagePositionPatient: [0, 0, 0],
          pixelSpacing: [1, 1],
          columnPixelSpacing: 1,
          rowPixelSpacing: 1,
          sliceThickness: 1,
          sliceLocation: 0,
          frameOfReferenceUID: "1.2.3.4.5.6.7",
          columns: 512,
          rows: 512
        };
        if (!metadata) {
          return planeDefaults;
        }
        const iop = getTagValue(metadata, "00200037", planeDefaults.imageOrientationPatient);
        const ipp = getTagValue(metadata, "00200032", planeDefaults.imagePositionPatient);
        const ps = getTagValue(metadata, "00280030", planeDefaults.pixelSpacing);
        const iopNum = iop.map((v) => Number(v));
        const ippNum = ipp.map((v) => Number(v));
        const psNum = ps.map((v) => Number(v));
        return {
          columnCosines: iopNum.slice(3, 6),
          rowCosines: iopNum.slice(0, 3),
          imageOrientationPatient: iopNum,
          imagePositionPatient: ippNum,
          pixelSpacing: psNum,
          columnPixelSpacing: psNum[1],
          rowPixelSpacing: psNum[0],
          sliceThickness: getTagValueSingleNumber(metadata, "00180050") ?? planeDefaults.sliceThickness,
          sliceLocation: getTagValueSingleNumber(metadata, "00201041") ?? planeDefaults.sliceLocation,
          frameOfReferenceUID: getTagValueSingle(metadata, "00200052") || planeDefaults.frameOfReferenceUID,
          columns: getTagValueSingleNumber(metadata, "00280011") ?? planeDefaults.columns,
          rows: getTagValueSingleNumber(metadata, "00280010") ?? planeDefaults.rows
        };
      }
      if (type === "voiLutModule") {
        if (!metadata) return void 0;
        const rawWC = getTagValue(metadata, "00281050", []);
        const rawWW = getTagValue(metadata, "00281051", []);
        if (!rawWC.length || !rawWW.length) return void 0;
        const wc = rawWC.map((v) => Number(v)).filter((n) => !isNaN(n));
        const ww = rawWW.map((v) => Number(v)).filter((n) => !isNaN(n) && n > 0);
        if (!wc.length || !ww.length) return void 0;
        return {
          windowCenter: wc,
          windowWidth: ww
        };
      }
      if (type === "generalSeriesModule") {
        if (!metadata) return void 0;
        return {
          modality: getTagValueSingle(metadata, "00080060"),
          seriesInstanceUID: getTagValueSingle(metadata, "0020000E"),
          seriesNumber: getTagValueSingleNumber(metadata, "00200011"),
          studyInstanceUID: getTagValueSingle(metadata, "0020000D")
        };
      }
      if (type === "instance") {
        return metadata;
      }
    } catch (err) {
      console.error("[Cornerstone] Metadata provider error:", err);
      if (type === "imagePixelModule") {
        return {
          samplesPerPixel: 1,
          photometricInterpretation: "MONOCHROME2",
          rows: 512,
          columns: 512,
          bitsAllocated: 16,
          bitsStored: 16,
          highBit: 15,
          pixelRepresentation: 0,
          windowCenter: 400,
          windowWidth: 2e3
        };
      }
    }
    return void 0;
  }, 1e4);
  initialized = true;
}

// src/integrated-viewer/emr-detail/components/dicom-viewer.tsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function DicomThumbnail({ studyUid, seriesUid, instanceUid, baseURL }) {
  const elementRef = useRef2(null);
  useEffect2(() => {
    if (!elementRef.current || !studyUid) return void 0;
    const renderingEngineId = "my-pacs-engine";
    const viewportId = `thumb-viewport-${seriesUid}`;
    const dicomBaseURL = baseURL.startsWith("http") || baseURL.startsWith("//") ? baseURL : `${window.location.protocol}//${window.location.host}${baseURL}`;
    const imageId = `wadouri:${dicomBaseURL}/imaging-study/dicom?studyUid=${studyUid}&seriesUid=${seriesUid}&instanceUid=${instanceUid}`;
    let renderingEngine = getRenderingEngine3(renderingEngineId);
    if (!renderingEngine) {
      renderingEngine = new RenderingEngine2(renderingEngineId);
    }
    const viewportInput = {
      viewportId,
      type: Enums4.ViewportType.STACK,
      element: elementRef.current,
      defaultOptions: {
        background: [0, 0, 0]
      }
    };
    renderingEngine.enableElement(viewportInput);
    const viewport = renderingEngine.getViewport(viewportId);
    viewport.setStack([imageId], 0).then(() => {
      viewport.render();
    });
    return () => {
      if (renderingEngine) {
        try {
          renderingEngine.disableElement(viewportId);
        } catch (e) {
        }
      }
    };
  }, [studyUid, seriesUid, instanceUid, baseURL]);
  return /* @__PURE__ */ jsx2("div", { ref: elementRef, style: { width: "100%", height: "100%" } });
}
function DicomViewer({
  open,
  study,
  seriesIndex,
  instanceIndex,
  seriesThumbnails,
  onClose,
  onSeriesChange,
  onInstanceChange
}) {
  const uid = useId().replace(/:/g, "");
  const engineId = `ice-engine-${uid}`;
  const stackViewportId = `dicom-stack-viewport-${uid}`;
  const toolGroupId = `ice-tool-group-${uid}`;
  const t = useLabels();
  const theme = useTheme2();
  const isMobile = useMediaQuery2(theme.breakpoints.down("md"));
  const viewportRef = useRef2(null);
  const [layoutMode, setLayoutMode] = useState2("single");
  const [mprReloadKey, setMprReloadKey] = useState2(0);
  const [csInitialized, setCsInitialized] = useState2(false);
  const [loadingError, setLoadingError] = useState2(null);
  const [refreshKey, setRefreshKey] = useState2(0);
  const [seriesDrawerOpen, setSeriesDrawerOpen] = useState2(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState2(null);
  const [pdfLoadError, setPdfLoadError] = useState2(false);
  const [pdfLoading, setPdfLoading] = useState2(false);
  const pdfBlobUrlRef = useRef2(null);
  const studyUid = study?.uid || (study ? extractStudyUidFromIdentifier(study.identifier || []) : null);
  const series = study?.series?.[seriesIndex];
  const seriesUid = series?.uid;
  const instances = useMemo2(() => {
    if (!series?.instance) return [];
    return [...series.instance].sort((a, b) => {
      const aNum = Number(a.number || 0);
      const bNum = Number(b.number || 0);
      return aNum - bNum;
    });
  }, [series?.instance]);
  const currentInstance = instances[instanceIndex] || instances[0];
  const [forceImageMode, setForceImageMode] = useState2(false);
  useEffect2(() => {
    setForceImageMode(false);
  }, [currentInstance?.uid]);
  const isEncapsulatedPdf = useMemo2(() => {
    if (forceImageMode) return false;
    const sopClass = currentInstance?.sopClass?.code || currentInstance?.sopClass || "";
    const mimeType = currentInstance?.mimeType || currentInstance?.mediaType || "";
    const seriesModality = (series?.modality?.code || series?.modality || "").toUpperCase();
    const titleLower = (currentInstance?.title || series?.description || "").toLowerCase();
    const isEncapsulatedPdfSopClass = sopClass === "1.2.840.10008.5.1.4.1.1.104.1";
    const isImageSopClass = sopClass === "1.2.840.10008.5.1.4.1.1.7" || // Secondary Capture Image Storage
    sopClass === "1.2.840.10008.5.1.4.1.1.77.1.4" || // VL Photographic Image Storage
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.1") || // Computed Radiography / Digital X-Ray / CT / MR
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.2") || // CT
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.4") || // MR
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.6") || // Ultrasound
    sopClass.startsWith("1.2.840.10008.5.1.4.1.1.77.");
    if (isImageSopClass) {
      return false;
    }
    if (isEncapsulatedPdfSopClass || mimeType === "application/pdf" || titleLower.includes(".pdf") || titleLower.includes("encapsulated pdf")) {
      return true;
    }
    if (seriesModality === "DOC" && !isImageSopClass) {
      return true;
    }
    return false;
  }, [currentInstance, series, forceImageMode]);
  const client = useIceClient();
  const baseURL = client.baseUrl ?? "";
  useEffect2(() => {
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
    client.getImagingStudyDicom(
      { studyUid, seriesUid, instanceUid: currentInstance.uid },
      controller.signal
    ).then((blob) => {
      if (revoked) return void 0;
      return blob.arrayBuffer();
    }).then((arrayBuffer) => {
      if (revoked || !arrayBuffer) return;
      const bytes = new Uint8Array(arrayBuffer);
      const pdfMagic = [37, 80, 68, 70];
      let pdfStart = -1;
      for (let i = 0; i < bytes.length - 4; i += 1) {
        if (bytes[i] === pdfMagic[0] && bytes[i + 1] === pdfMagic[1] && bytes[i + 2] === pdfMagic[2] && bytes[i + 3] === pdfMagic[3]) {
          pdfStart = i;
          break;
        }
      }
      const explicitPdfSop = (currentInstance?.sopClass?.code || currentInstance?.sopClass) === "1.2.840.10008.5.1.4.1.1.104.1";
      if (pdfStart === -1 && !explicitPdfSop) {
        setPdfBlobUrl(null);
        setPdfLoadError(false);
        setPdfLoading(false);
        setForceImageMode(true);
        return;
      }
      const pdfBlob = pdfStart !== -1 ? new Blob([bytes.subarray(pdfStart)], { type: "application/pdf" }) : new Blob([arrayBuffer], { type: "application/pdf" });
      const next = URL.createObjectURL(pdfBlob);
      if (pdfBlobUrlRef.current) URL.revokeObjectURL(pdfBlobUrlRef.current);
      pdfBlobUrlRef.current = next;
      setPdfBlobUrl(next);
      setPdfLoadError(false);
      setPdfLoading(false);
    }).catch((err) => {
      if (!revoked) {
        console.warn("[DICOM Viewer] Encapsulated PDF fetch failed:", err);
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
  useEffect2(() => {
    setLayoutMode("single");
  }, [seriesUid]);
  useEffect2(() => {
    if (!open) {
      return void 0;
    }
    let active = true;
    const init = async () => {
      try {
        configureCornerstoneAuth({
          withCredentials: client.withCredentials ?? true,
          getHeaders: client.getAuthHeaders
        });
        await initCornerstone();
        if (active) setCsInitialized(true);
      } catch (err) {
        console.error("Cornerstone init error:", err);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [open, client]);
  const imageIds = useMemo2(() => {
    if (!csInitialized || !open || !studyUid || !seriesUid || !instances.length || isEncapsulatedPdf) {
      return [];
    }
    const dicomBaseURL = baseURL.startsWith("http") || baseURL.startsWith("//") ? baseURL : `${window.location.protocol}//${window.location.host}${baseURL}`;
    return instances.map((inst) => {
      const instUid = inst.uid;
      return `wadouri:${dicomBaseURL}/imaging-study/dicom?studyUid=${studyUid}&seriesUid=${seriesUid}&instanceUid=${instUid}`;
    });
  }, [csInitialized, open, studyUid, seriesUid, instances, baseURL, isEncapsulatedPdf]);
  useEffect2(() => {
    if (open && csInitialized && imageIds.length > 0) {
      const resizeAndRender = () => {
        const engine = getRenderingEngine3(engineId);
        if (engine) {
          engine.resize(true);
          engine.render();
        }
      };
      const timers = [150, 400, 800].map((ms) => setTimeout(resizeAndRender, ms));
      return () => timers.forEach(clearTimeout);
    }
    return void 0;
  }, [open, csInitialized, imageIds, layoutMode]);
  useEffect2(() => {
    if (!csInitialized || !open || layoutMode !== "single" || imageIds.length === 0 || !viewportRef.current || isEncapsulatedPdf) {
      return void 0;
    }
    const renderingEngineId = engineId;
    const viewportId = stackViewportId;
    let renderingEngine = getRenderingEngine3(renderingEngineId);
    if (!renderingEngine) {
      renderingEngine = new RenderingEngine2(renderingEngineId);
    }
    const viewportInput = {
      viewportId,
      type: Enums4.ViewportType.STACK,
      element: viewportRef.current,
      defaultOptions: {
        background: [0, 0, 0]
      }
    };
    renderingEngine.enableElement(viewportInput);
    const viewport = renderingEngine.getViewport(viewportId);
    const startIndex = instanceIndex >= 0 && instanceIndex < imageIds.length ? instanceIndex : 0;
    viewport.setStack(imageIds, startIndex).then(() => {
      viewport.render();
    });
    let toolGroup = ToolGroupManager2.getToolGroup(toolGroupId);
    if (!toolGroup) {
      toolGroup = ToolGroupManager2.createToolGroup(toolGroupId);
      if (!toolGroup) return void 0;
      toolGroup.addTool(WindowLevelTool3.toolName);
      toolGroup.addTool(PanTool3.toolName);
      toolGroup.addTool(ZoomTool3.toolName);
      toolGroup.addTool(StackScrollTool3.toolName);
    }
    toolGroup.addViewport(viewportId, renderingEngineId);
    toolGroup.setToolActive(WindowLevelTool3.toolName, {
      bindings: [{ mouseButton: csToolsEnums2.MouseBindings.Primary }]
    });
    toolGroup.setToolActive(PanTool3.toolName, {
      bindings: [{ mouseButton: csToolsEnums2.MouseBindings.Secondary }]
    });
    toolGroup.setToolActive(ZoomTool3.toolName, {
      bindings: [
        {
          mouseButton: csToolsEnums2.MouseBindings.Primary,
          modifierKey: csToolsEnums2.KeyboardBindings.Shift
        }
      ]
    });
    toolGroup.setToolActive(StackScrollTool3.toolName);
    const handleNewImage = (evt) => {
      const { imageId } = evt.detail;
      const index = imageIds.indexOf(imageId);
      if (index !== -1 && index !== instanceIndex) {
        onInstanceChange(index);
      }
    };
    const element = viewportRef.current;
    element.addEventListener(Enums4.Events.STACK_NEW_IMAGE, handleNewImage);
    return () => {
      element.removeEventListener(Enums4.Events.STACK_NEW_IMAGE, handleNewImage);
      if (toolGroup) {
        toolGroup.removeViewports(renderingEngineId, viewportId);
      }
      if (renderingEngine) {
        renderingEngine.disableElement(viewportId);
      }
    };
  }, [csInitialized, open, layoutMode, imageIds, instanceIndex, onInstanceChange, refreshKey]);
  useEffect2(() => {
    if (!csInitialized || !open || layoutMode !== "single" || imageIds.length === 0) {
      return void 0;
    }
    const renderingEngine = getRenderingEngine3(engineId);
    if (!renderingEngine) {
      return void 0;
    }
    const viewport = renderingEngine.getViewport(stackViewportId);
    if (viewport) {
      const currentIndex = viewport.getCurrentImageIdIndex();
      if (currentIndex !== instanceIndex && instanceIndex >= 0 && instanceIndex < imageIds.length) {
        viewport.setImageIdIndex(instanceIndex);
      }
    }
    return void 0;
  }, [instanceIndex, imageIds, csInitialized, open, layoutMode]);
  const title = study ? study.description || `ImagingStudy ${studyUid || ""}` : "Viewer";
  const seriesSidebarContent = /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx2(Typography2, { variant: "subtitle2", sx: { mb: 2 }, children: t("dicom.series", "Series") }),
    /* @__PURE__ */ jsx2(Stack, { spacing: 1.5, children: Array.isArray(study?.series) && study.series.length ? study.series.map((s, i) => {
      const isActive = seriesIndex === i;
      const thumb = seriesThumbnails[i];
      return /* @__PURE__ */ jsxs2(
        ButtonBase,
        {
          onClick: () => {
            onSeriesChange(i);
            if (isMobile) setSeriesDrawerOpen(false);
          },
          sx: (thm) => ({
            display: "flex",
            width: "100%",
            textAlign: "left",
            borderRadius: 1,
            border: `1px solid ${isActive ? thm.palette.primary.main : thm.palette.divider}`,
            padding: thm.spacing(1),
            gap: thm.spacing(1.5),
            bgcolor: isActive ? thm.palette.action.selected : "background.paper",
            boxShadow: isActive ? iceShadow(thm, "md") : "none",
            "&:hover": {
              bgcolor: isActive ? thm.palette.action.selected : thm.palette.action.hover
            }
          }),
          children: [
            /* @__PURE__ */ jsx2(
              Box2,
              {
                sx: {
                  width: isMobile ? 60 : 80,
                  height: isMobile ? 60 : 80,
                  borderRadius: 1,
                  overflow: "hidden",
                  bgcolor: "black",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                },
                children: (() => {
                  const isSeriesPdf = (typeof s.modality === "object" ? s.modality?.code : s.modality) === "DOC" || s.instance?.[0]?.sopClass?.code === "1.2.840.10008.5.1.4.1.1.104.1" || s.instance?.[0]?.sopClass === "1.2.840.10008.5.1.4.1.1.104.1";
                  if (isSeriesPdf) {
                    return /* @__PURE__ */ jsxs2(
                      Box2,
                      {
                        sx: {
                          color: "primary.main",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center"
                        },
                        children: [
                          /* @__PURE__ */ jsxs2(
                            "svg",
                            {
                              xmlns: "http://www.w3.org/2000/svg",
                              width: "28",
                              height: "28",
                              viewBox: "0 0 24 24",
                              fill: "none",
                              stroke: "currentColor",
                              strokeWidth: "2",
                              strokeLinecap: "round",
                              strokeLinejoin: "round",
                              children: [
                                /* @__PURE__ */ jsx2("path", { d: "M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" }),
                                /* @__PURE__ */ jsx2("polyline", { points: "14 2 14 8 20 8" }),
                                /* @__PURE__ */ jsx2("path", { d: "M10 13H8v5" }),
                                /* @__PURE__ */ jsx2("path", { d: "M8 15h2" }),
                                /* @__PURE__ */ jsx2("path", { d: "M13 13h1.5a1.5 1.5 0 0 1 0 3H13v2" }),
                                /* @__PURE__ */ jsx2("path", { d: "M17 13h3" })
                              ]
                            }
                          ),
                          /* @__PURE__ */ jsx2(
                            Typography2,
                            {
                              variant: "caption",
                              sx: { fontSize: "0.65rem", fontWeight: "bold", mt: 0.25 },
                              children: "PDF"
                            }
                          )
                        ]
                      }
                    );
                  }
                  if (thumb) {
                    return /* @__PURE__ */ jsx2(
                      "img",
                      {
                        src: thumb,
                        alt: s.description || s.uid || `Series ${i + 1}`,
                        style: { width: "100%", height: "100%", objectFit: "cover" }
                      }
                    );
                  }
                  if (s.instance?.[0]?.uid && csInitialized) {
                    return /* @__PURE__ */ jsx2(
                      DicomThumbnail,
                      {
                        studyUid,
                        seriesUid: s.uid,
                        instanceUid: s.instance[0].uid,
                        baseURL
                      }
                    );
                  }
                  return /* @__PURE__ */ jsx2(Skeleton, { variant: "rectangular", width: "100%", height: "100%" });
                })()
              }
            ),
            /* @__PURE__ */ jsxs2(Box2, { sx: { flex: 1, minWidth: 0 }, children: [
              /* @__PURE__ */ jsx2(Typography2, { variant: "subtitle2", noWrap: true, children: s.description || t("dicom.noDescription", "No Description") }),
              /* @__PURE__ */ jsxs2(Typography2, { variant: "caption", color: "text.secondary", display: "block", children: [
                s.instance?.length || 0,
                " ",
                t("dicom.instancesCount", "instances")
              ] }),
              s.modality && /* @__PURE__ */ jsx2(
                Typography2,
                {
                  variant: "caption",
                  sx: { fontWeight: "bold", color: "primary.main" },
                  children: typeof s.modality === "object" ? s.modality?.code : s.modality
                }
              )
            ] })
          ]
        },
        s.uid || i
      );
    }) : /* @__PURE__ */ jsx2(Typography2, { variant: "body2", color: "text.secondary", children: t("dicom.noSeriesData", "No series data") }) }),
    !isMobile && /* @__PURE__ */ jsxs2(
      Box2,
      {
        sx: {
          mt: 3,
          p: 1.5,
          borderRadius: 1,
          bgcolor: (thm) => tone(thm, "info", "lighter"),
          color: (thm) => tone(thm, "info", "darker")
        },
        children: [
          /* @__PURE__ */ jsx2(Typography2, { variant: "caption", sx: { display: "block", fontWeight: "bold", mb: 0.5 }, children: t("dicom.controls", "Controls:") }),
          /* @__PURE__ */ jsxs2(Typography2, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsWindowLevel", "Drag Left Click: Window / Level")
          ] }),
          /* @__PURE__ */ jsxs2(Typography2, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsPan", "Drag Right Click: Pan")
          ] }),
          /* @__PURE__ */ jsxs2(Typography2, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsZoom", "Shift + Drag Left Click: Zoom")
          ] }),
          /* @__PURE__ */ jsxs2(Typography2, { variant: "caption", sx: { display: "block" }, children: [
            "\u2022 ",
            t("dicom.controlsScroll", "Scroll Wheel: Slice Navigate / Scroll")
          ] })
        ]
      }
    )
  ] });
  return /* @__PURE__ */ jsxs2(
    Dialog,
    {
      open,
      onClose,
      fullWidth: true,
      fullScreen: isMobile,
      maxWidth: "xl",
      PaperProps: {
        sx: {
          ...!isMobile && {
            maxHeight: "95vh",
            height: "95vh"
          }
        }
      },
      children: [
        /* @__PURE__ */ jsx2(DialogTitle, { sx: { py: isMobile ? 1 : 2, px: isMobile ? 1.5 : 3 }, children: /* @__PURE__ */ jsx2(Stack, { direction: "row", justifyContent: "space-between", alignItems: "center", sx: { gap: 1 }, children: isMobile ? /* @__PURE__ */ jsxs2(Fragment2, { children: [
          /* @__PURE__ */ jsx2(IconButton2, { size: "small", onClick: onClose, sx: { color: "text.primary" }, children: /* @__PURE__ */ jsx2(
            "svg",
            {
              xmlns: "http://www.w3.org/2000/svg",
              width: "20",
              height: "20",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              children: /* @__PURE__ */ jsx2("path", { d: "M19 12H5M12 19l-7-7 7-7" })
            }
          ) }),
          /* @__PURE__ */ jsx2(Typography2, { variant: "subtitle2", noWrap: true, sx: { flex: 1, mx: 0.5 }, children: title }),
          /* @__PURE__ */ jsxs2(Stack, { direction: "row", spacing: 0.5, children: [
            /* @__PURE__ */ jsx2(
              Button2,
              {
                variant: layoutMode === "single" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("single"),
                sx: { minWidth: 0, px: 1, fontSize: "0.7rem" },
                children: t("dicom.mode2dShort", "2D")
              }
            ),
            /* @__PURE__ */ jsx2(
              Button2,
              {
                variant: layoutMode === "mpr" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("mpr"),
                disabled: imageIds.length === 0,
                sx: { minWidth: 0, px: 1, fontSize: "0.7rem" },
                children: t("dicom.modeMprShort", "MPR")
              }
            ),
            /* @__PURE__ */ jsx2(
              IconButton2,
              {
                size: "small",
                onClick: () => setRefreshKey((prev) => prev + 1),
                disabled: imageIds.length === 0,
                children: /* @__PURE__ */ jsxs2(
                  "svg",
                  {
                    xmlns: "http://www.w3.org/2000/svg",
                    width: "16",
                    height: "16",
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    children: [
                      /* @__PURE__ */ jsx2("polyline", { points: "23 4 23 10 17 10" }),
                      /* @__PURE__ */ jsx2("polyline", { points: "1 20 1 14 7 14" }),
                      /* @__PURE__ */ jsx2("path", { d: "M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" })
                    ]
                  }
                )
              }
            )
          ] })
        ] }) : /* @__PURE__ */ jsxs2(Fragment2, { children: [
          /* @__PURE__ */ jsx2(Typography2, { variant: "h6", children: title }),
          /* @__PURE__ */ jsxs2(Stack, { direction: "row", spacing: 1, children: [
            /* @__PURE__ */ jsx2(
              Button2,
              {
                variant: layoutMode === "single" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("single"),
                children: t("dicom.mode2dStack", "2D Stack")
              }
            ),
            /* @__PURE__ */ jsx2(
              Button2,
              {
                variant: layoutMode === "mpr" ? "contained" : "outlined",
                size: "small",
                onClick: () => setLayoutMode("mpr"),
                disabled: imageIds.length === 0,
                children: t("dicom.modeMprView", "MPR View")
              }
            ),
            /* @__PURE__ */ jsx2(
              Button2,
              {
                variant: "outlined",
                size: "small",
                onClick: () => setRefreshKey((prev) => prev + 1),
                disabled: imageIds.length === 0,
                children: t("viewer.refresh", "Refresh")
              }
            ),
            /* @__PURE__ */ jsx2(Button2, { size: "small", onClick: onClose, children: t("common.close", "Close") })
          ] })
        ] }) }) }),
        /* @__PURE__ */ jsx2(
          DialogContent,
          {
            dividers: true,
            sx: {
              height: isMobile ? "calc(100vh - 56px)" : "calc(95vh - 64px)",
              overflow: "hidden",
              p: 0
            },
            children: /* @__PURE__ */ jsxs2(Box2, { sx: { display: "flex", height: "100%", position: "relative" }, children: [
              !isMobile && /* @__PURE__ */ jsx2(
                Box2,
                {
                  sx: {
                    width: 280,
                    borderRight: 1,
                    borderColor: "divider",
                    p: 2,
                    overflowY: "auto",
                    bgcolor: neutralBg
                  },
                  children: seriesSidebarContent
                }
              ),
              isMobile && /* @__PURE__ */ jsxs2(
                Drawer,
                {
                  anchor: "bottom",
                  open: seriesDrawerOpen,
                  onClose: () => setSeriesDrawerOpen(false),
                  PaperProps: {
                    sx: {
                      maxHeight: "65vh",
                      borderTopLeftRadius: 16,
                      borderTopRightRadius: 16,
                      px: 2,
                      pt: 1.5,
                      pb: 2
                    }
                  },
                  children: [
                    /* @__PURE__ */ jsx2(Box2, { sx: { display: "flex", justifyContent: "center", mb: 1.5 }, children: /* @__PURE__ */ jsx2(Box2, { sx: { width: 40, height: 4, borderRadius: 2, bgcolor: "grey.400" } }) }),
                    seriesSidebarContent
                  ]
                }
              ),
              /* @__PURE__ */ jsxs2(
                Box2,
                {
                  sx: {
                    flex: 1,
                    position: "relative",
                    bgcolor: "black",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    overflow: "hidden"
                  },
                  children: [
                    !csInitialized && layoutMode === "single" && /* @__PURE__ */ jsxs2(
                      Box2,
                      {
                        sx: {
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          zIndex: 10,
                          textAlign: "center"
                        },
                        children: [
                          /* @__PURE__ */ jsx2(
                            Skeleton,
                            {
                              variant: "rectangular",
                              width: isMobile ? 250 : 400,
                              height: isMobile ? 250 : 400,
                              sx: { bgcolor: "grey.800" }
                            }
                          ),
                          /* @__PURE__ */ jsx2(Typography2, { variant: "body2", sx: { mt: 2, color: "white" }, children: t("dicom.streamingImages", "Streaming DICOM Web images...") })
                        ]
                      }
                    ),
                    loadingError && /* @__PURE__ */ jsx2(
                      Box2,
                      {
                        sx: {
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          zIndex: 10,
                          textAlign: "center",
                          px: 2
                        },
                        children: /* @__PURE__ */ jsx2(Typography2, { variant: "body2", sx: { color: "error.main", mb: 2 }, children: loadingError })
                      }
                    ),
                    isEncapsulatedPdf ? pdfBlobUrl ? /* @__PURE__ */ jsx2(
                      "iframe",
                      {
                        src: pdfBlobUrl,
                        title: "Encapsulated DICOM PDF",
                        style: {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          border: 0,
                          zIndex: 5,
                          background: "#fff"
                        }
                      }
                    ) : /* @__PURE__ */ jsx2(
                      Box2,
                      {
                        sx: {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          zIndex: 5,
                          bgcolor: "#1a1a1a",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexDirection: "column",
                          gap: 1.5
                        },
                        children: pdfLoadError ? /* @__PURE__ */ jsx2(
                          Typography2,
                          {
                            variant: "body2",
                            sx: { color: "#f44336", textAlign: "center", px: 2 },
                            children: t("dicom.pdfLoadError", "Gagal memuat Dokumen PDF Encapsulated DICOM.")
                          }
                        ) : /* @__PURE__ */ jsxs2(Fragment2, { children: [
                          /* @__PURE__ */ jsx2(CircularProgress2, { size: 32, color: "primary" }),
                          /* @__PURE__ */ jsx2(Typography2, { variant: "body2", sx: { color: "#fff" }, children: t("dicom.loadingPdf", "Memuat Dokumen PDF...") })
                        ] })
                      }
                    ) : layoutMode === "mpr" ? /* @__PURE__ */ jsx2(
                      OrthogonalVolumeLayout,
                      {
                        onRequestReload: () => setMprReloadKey((k) => k + 1),
                        imageIds,
                        seriesInstanceUID: seriesUid || "",
                        onClose: () => setLayoutMode("single"),
                        modality: typeof series?.modality === "object" ? series?.modality?.code : series?.modality,
                        seriesDescription: series?.description
                      },
                      mprReloadKey
                    ) : (
                      /* Viewport DOM container */
                      /* @__PURE__ */ jsx2(
                        "div",
                        {
                          ref: viewportRef,
                          style: {
                            width: "100%",
                            height: "100%",
                            outline: "none"
                          }
                        }
                      )
                    ),
                    layoutMode === "single" && /* @__PURE__ */ jsxs2(
                      Box2,
                      {
                        sx: {
                          position: "absolute",
                          bottom: isMobile ? 56 : 16,
                          left: 16,
                          color: "common.white",
                          pointerEvents: "none",
                          textShadow: "1px 1px 2px black",
                          zIndex: 2
                        },
                        children: [
                          /* @__PURE__ */ jsxs2(Typography2, { variant: "caption", display: "block", children: [
                            (typeof series?.modality === "object" ? series?.modality?.code : series?.modality) || "",
                            " ",
                            "| ",
                            series?.description || ""
                          ] }),
                          /* @__PURE__ */ jsxs2(Typography2, { variant: "caption", display: "block", children: [
                            t("dicom.instance", "Instance"),
                            ": ",
                            instanceIndex + 1,
                            " / ",
                            instances.length
                          ] })
                        ]
                      }
                    ),
                    isMobile && /* @__PURE__ */ jsx2(
                      Box2,
                      {
                        sx: {
                          position: "absolute",
                          bottom: 12,
                          left: "50%",
                          transform: "translateX(-50%)",
                          zIndex: 10
                        },
                        children: /* @__PURE__ */ jsxs2(
                          Button2,
                          {
                            variant: "contained",
                            size: "small",
                            onClick: () => setSeriesDrawerOpen(true),
                            sx: {
                              borderRadius: 5,
                              px: 2.5,
                              py: 0.75,
                              backdropFilter: "blur(8px)",
                              bgcolor: "rgba(255,255,255,0.15)",
                              color: "white",
                              border: "1px solid rgba(255,255,255,0.25)",
                              "&:hover": { bgcolor: "rgba(255,255,255,0.25)" },
                              fontSize: "0.75rem",
                              textTransform: "none",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
                            },
                            children: [
                              t("dicom.series", "Series"),
                              " (",
                              study?.series?.length || 0,
                              ")"
                            ]
                          }
                        )
                      }
                    )
                  ]
                }
              )
            ] })
          }
        )
      ]
    }
  );
}

export {
  configureCornerstoneAuth,
  initCornerstone,
  DicomViewer
};
//# sourceMappingURL=chunk-SSRSDGSP.js.map