import { getRenderingEngine } from '@cornerstonejs/core';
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
  Enums as csToolsEnums,
} from '@cornerstonejs/tools';

import { ORTHO_VIEWPORT_REFERENCE_COLORS } from './types';

const { createVOISynchronizer, createSlabThicknessSynchronizer } = synchronizers;

function safeAddTool(tool: Parameters<typeof addTool>[0]) {
  try {
    addTool(tool);
  } catch {
    /* already registered */
  }
}

/**
 * Cornerstone3D-style MPR tool group: CrosshairsTool with reference-line configuration,
 * manipulation bindings (pan / zoom / wheel scroll), optional VOI sync and slab-thickness sync.
 * Viewports are registered on the tool group before CrosshairsTool is added (required by CS3D).
 */
export class VolumeToolManager {
  private toolGroupId: string;
  private renderingEngineId: string;
  private readonly voiSyncId: string;
  private readonly slabSyncId: string;

  constructor(toolGroupId: string, renderingEngineId: string = '') {
    this.toolGroupId = toolGroupId;
    this.renderingEngineId = renderingEngineId;
    this.voiSyncId = `${toolGroupId}_voi_sync`;
    this.slabSyncId = `${toolGroupId}_slab_sync`;
  }

  public initialize(viewportIds: string[]) {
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
        /* ignore */
      }
    }

    toolGroup = ToolGroupManager.createToolGroup(this.toolGroupId);
    if (!toolGroup) {
      throw new Error('Failed to create volume tool group');
    }

    // 1) Register viewports first — required for CrosshairsTool (see cornerstone3D crosshairs example).
    if (!this.renderingEngineId) {
      throw new Error('VolumeToolManager: renderingEngineId is required for MPR tool group');
    }
    viewportIds.forEach((id) => {
      toolGroup!.addViewport(id, this.renderingEngineId);
    });

    const getReferenceLineColor = (viewportId: string) =>
      ORTHO_VIEWPORT_REFERENCE_COLORS[viewportId] ?? 'rgb(0, 200, 0)';

    const getReferenceLineControllable = (_viewportId: string) => true;
    const getReferenceLineDraggableRotatable = (_viewportId: string) => true;
    const getReferenceLineSlabThicknessControlsOn = (_viewportId: string) => true;

    const isMobile =
      typeof window !== 'undefined' && window.matchMedia('(any-pointer:coarse)').matches;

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
        handleRadius: 9,
      },
    });

    // Crosshairs: primary; W/L: Shift+primary (cornerstone3D crosshairs demo pattern).
    toolGroup.setToolActive(CrosshairsTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Primary }],
    });
    toolGroup.setToolActive(WindowLevelTool.toolName, {
      bindings: [
        {
          mouseButton: csToolsEnums.MouseBindings.Primary,
          modifierKey: csToolsEnums.KeyboardBindings.Shift,
        },
      ],
    });
    toolGroup.setToolActive(ZoomTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Secondary }],
    });
    toolGroup.setToolActive(PanTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Auxiliary }],
    });
    toolGroup.setToolActive(StackScrollTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Wheel }],
    });
    toolGroup.setToolPassive(LengthTool.toolName);

    // VOI (Window/Level) synchronizer across orthogonal views
    if (viewportIds.length > 1 && this.renderingEngineId) {
      try {
        const voiSync = createVOISynchronizer(this.voiSyncId, {
          syncInvertState: true,
          syncColormap: true,
        });
        viewportIds.forEach((id) => {
          voiSync.add({ renderingEngineId: this.renderingEngineId, viewportId: id });
        });
      } catch (e) {
        console.warn('[VolumeToolManager] VOI synchronizer failed:', e);
      }
    }

    // Slab thickness sync (optional; default off — matches crosshairs example toolbar)
    if (viewportIds.length > 1 && this.renderingEngineId) {
      try {
        const slabSync = createSlabThicknessSynchronizer(this.slabSyncId);
        viewportIds.forEach((id) => {
          slabSync.add({ renderingEngineId: this.renderingEngineId, viewportId: id });
        });
        slabSync.setEnabled(false);
      } catch (e) {
        console.warn('[VolumeToolManager] Slab thickness synchronizer failed:', e);
      }
    }
  }

  public setSlabThicknessSyncEnabled(enabled: boolean) {
    const sync = SynchronizerManager.getSynchronizer(this.slabSyncId);
    sync?.setEnabled(enabled);
  }

  public setCrosshairsSlabBlendMode(blendMode: any) {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    const crosshairsInstance = toolGroup.getToolInstance(CrosshairsTool.toolName) as {
      configuration?: { slabThicknessBlendMode?: any };
    } | null;
    if (!crosshairsInstance) return;
    const oldConfiguration = crosshairsInstance.configuration || {};
    crosshairsInstance.configuration = {
      ...oldConfiguration,
      slabThicknessBlendMode: blendMode,
    };
    toolGroup.viewportsInfo.forEach(
      ({ viewportId, renderingEngineId }: { viewportId: string; renderingEngineId: string }) => {
        const renderingEngine = getRenderingEngine(renderingEngineId);
        if (!renderingEngine) return;
        const viewport = renderingEngine.getViewport(viewportId) as any;
        viewport?.setBlendMode?.(blendMode);
        viewport?.render?.();
      }
    );
  }

  public setActiveToolWindowLevel() {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    toolGroup.setToolActive(WindowLevelTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Primary }],
    });
    toolGroup.setToolPassive(CrosshairsTool.toolName);
  }

  public setActiveToolCrosshairs() {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    toolGroup.setToolActive(CrosshairsTool.toolName, {
      bindings: [{ mouseButton: csToolsEnums.MouseBindings.Primary }],
    });
    toolGroup.setToolActive(WindowLevelTool.toolName, {
      bindings: [
        {
          mouseButton: csToolsEnums.MouseBindings.Primary,
          modifierKey: csToolsEnums.KeyboardBindings.Shift,
        },
      ],
    });
  }

  public resetCrosshairs() {
    const toolGroup = ToolGroupManager.getToolGroup(this.toolGroupId);
    if (!toolGroup) return;
    const inst = toolGroup.getToolInstance(CrosshairsTool.toolName) as {
      resetCrosshairs?: () => void;
    };
    inst?.resetCrosshairs?.();
  }

  public destroy() {
    SynchronizerManager.destroySynchronizer(this.voiSyncId);
    SynchronizerManager.destroySynchronizer(this.slabSyncId);
    try {
      ToolGroupManager.destroyToolGroup(this.toolGroupId);
    } catch {
      /* ignore */
    }
  }
}
