import {
  Enums,
  RenderingEngine,
  getRenderingEngine,
  setVolumesForViewports,
} from '@cornerstonejs/core';

import { VolumeToolManager } from './VolumeToolManager';
import { ORTHO_VIEWPORTS, VOLUME_TOOL_GROUP_ID } from './types';

export class OrthogonalVolumeViewportManager {
  private renderingEngineId: string;
  private toolManager: VolumeToolManager;
  private renderingEngine: any = null;

  constructor(renderingEngineId: string) {
    this.renderingEngineId = renderingEngineId;
    this.toolManager = new VolumeToolManager(
      `${VOLUME_TOOL_GROUP_ID}_${renderingEngineId}`,
      renderingEngineId
    );
  }

  public initialize(elements: {
    axial: HTMLDivElement;
    sagittal: HTMLDivElement;
    coronal: HTMLDivElement;
  }) {
    // Destroy existing engine if any
    const existing = getRenderingEngine(this.renderingEngineId);
    if (existing) {
      try {
        existing.destroy();
      } catch {
        /* ignore */
      }
    }

    this.renderingEngine = new RenderingEngine(this.renderingEngineId);

    const viewportConfigs = [
      {
        viewportId: ORTHO_VIEWPORTS.AXIAL,
        type: Enums.ViewportType.ORTHOGRAPHIC,
        element: elements.axial,
        defaultOptions: {
          orientation: Enums.OrientationAxis.AXIAL,
          background: [0, 0, 0] as [number, number, number],
        },
      },
      {
        viewportId: ORTHO_VIEWPORTS.SAGITTAL,
        type: Enums.ViewportType.ORTHOGRAPHIC,
        element: elements.sagittal,
        defaultOptions: {
          orientation: Enums.OrientationAxis.SAGITTAL,
          background: [0, 0, 0] as [number, number, number],
        },
      },
      {
        viewportId: ORTHO_VIEWPORTS.CORONAL,
        type: Enums.ViewportType.ORTHOGRAPHIC,
        element: elements.coronal,
        defaultOptions: {
          orientation: Enums.OrientationAxis.CORONAL,
          background: [0, 0, 0] as [number, number, number],
        },
      },
    ];

    this.renderingEngine.setViewports(viewportConfigs);
    this.toolManager.initialize(viewportConfigs.map((c) => c.viewportId));
  }

  public async setVolume(volumeId: string) {
    if (!this.renderingEngine) throw new Error('Rendering engine not initialized');

    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];

    await setVolumesForViewports(this.renderingEngine, [{ volumeId }], viewportIds);

    // Cornerstone3D MPR: reset cameras after volume is bound
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id) as any;
      viewport?.resetCamera?.({
        resetPan: true,
        resetZoom: true,
        resetToCenter: true,
        resetRotation: true,
      });
    });

    this.toolManager.resetCrosshairs();
    this.renderingEngine.renderViewports(viewportIds);
  }

  public setWindowLevel(windowWidth: number, windowCenter: number) {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id) as any;
      if (viewport?.setProperties) {
        const lower = windowCenter - windowWidth / 2;
        const upper = windowCenter + windowWidth / 2;
        viewport.setProperties({ voiRange: { lower, upper } });
      }
    });
    this.renderingEngine.renderViewports(viewportIds);
  }

  public setBlendMode(blendMode: any) {
    if (!this.renderingEngine) return;

    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];

    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id) as any;
      viewport?.setBlendMode?.(blendMode);
    });
    this.renderingEngine.renderViewports(viewportIds);
  }

  public setSlabThickness(thickness: number) {
    if (!this.renderingEngine) return;

    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];

    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id) as any;
      if (viewport?.setSlabThickness) {
        viewport.setSlabThickness(thickness);
      }
    });
    this.renderingEngine.renderViewports(viewportIds);
  }

  public setSlabThicknessSyncEnabled(enabled: boolean) {
    this.toolManager.setSlabThicknessSyncEnabled(enabled);
  }

  public setCrosshairsSlabBlendMode(blendMode: any) {
    this.toolManager.setCrosshairsSlabBlendMode(blendMode);
  }

  public setActiveTool(tool: 'crosshairs' | 'windowLevel') {
    if (tool === 'crosshairs') {
      this.toolManager.setActiveToolCrosshairs();
    } else {
      this.toolManager.setActiveToolWindowLevel();
    }
  }

  public resetViewports() {
    if (!this.renderingEngine) return;
    const viewportIds = [ORTHO_VIEWPORTS.AXIAL, ORTHO_VIEWPORTS.SAGITTAL, ORTHO_VIEWPORTS.CORONAL];
    viewportIds.forEach((id) => {
      const viewport = this.renderingEngine?.getViewport(id) as any;
      viewport?.resetCamera?.({
        resetPan: true,
        resetZoom: true,
        resetToCenter: true,
        resetRotation: true,
      });
    });
    this.toolManager.resetCrosshairs();
    this.renderingEngine.renderViewports(viewportIds);
  }

  public destroy() {
    this.toolManager.destroy();
    if (this.renderingEngine) {
      try {
        this.renderingEngine.destroy();
      } catch {
        /* ignore */
      }
      this.renderingEngine = null;
    }
  }
}
