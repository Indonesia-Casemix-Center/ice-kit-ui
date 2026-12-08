import {
  cache,
  Enums,
  eventTarget,
  volumeLoader,
  cornerstoneStreamingImageVolumeLoader,
} from '@cornerstonejs/core';

export interface VolumeProgressDetail {
  volumeId: string;
  framesLoaded: number;
  framesTotal: number;
  percentage: number;
}

export type VolumeProgressCallback = (detail: VolumeProgressDetail) => void;

export class VolumeLoaderService {
  private static instance: VolumeLoaderService;
  private callbacks: Map<string, VolumeProgressCallback[]> = new Map();
  private volumeLoaderRegistered = false;

  private constructor() {
    this.ensureVolumeLoader();
    this.setupEventListeners();
  }

  public static getInstance(): VolumeLoaderService {
    if (!VolumeLoaderService.instance) {
      VolumeLoaderService.instance = new VolumeLoaderService();
    }
    return VolumeLoaderService.instance;
  }

  private ensureVolumeLoader() {
    if (!this.volumeLoaderRegistered) {
      try {
        volumeLoader.registerUnknownVolumeLoader(cornerstoneStreamingImageVolumeLoader as any);
        this.volumeLoaderRegistered = true;
      } catch {
        this.volumeLoaderRegistered = true;
      }
    }
  }

  private setupEventListeners() {
    eventTarget.addEventListener(Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, (evt: any) => {
      const { volumeId } = evt.detail;
      const detail: VolumeProgressDetail = {
        volumeId,
        framesLoaded: evt.detail.framesLoaded || 0,
        framesTotal: evt.detail.framesTotal || 0,
        percentage: 100,
      };
      this.notifyCallbacks(volumeId, detail);
      setTimeout(() => this.callbacks.delete(volumeId), 2000);
    });

    // Streaming progress (frames processed) for UI
    eventTarget.addEventListener(Enums.Events.IMAGE_VOLUME_MODIFIED, (evt: any) => {
      const { volumeId, framesProcessed, numberOfFrames } = evt.detail || {};
      if (!volumeId || numberOfFrames == null || framesProcessed == null) return;
      const callbacks = this.callbacks.get(volumeId);
      if (!callbacks?.length) return;
      const pct = Math.min(99, Math.round((framesProcessed / Math.max(1, numberOfFrames)) * 100));
      const detail: VolumeProgressDetail = {
        volumeId,
        framesLoaded: framesProcessed,
        framesTotal: numberOfFrames,
        percentage: pct,
      };
      callbacks.forEach((cb) => {
        try {
          cb(detail);
        } catch {
          /* ignore */
        }
      });
    });
  }

  private notifyCallbacks(volumeId: string, detail: VolumeProgressDetail) {
    const volumeCallbacks = this.callbacks.get(volumeId);
    if (volumeCallbacks) {
      volumeCallbacks.forEach((cb) => {
        try {
          cb(detail);
        } catch {
          /* ignore */
        }
      });
    }
  }

  /**
   * Creates and loads a Cornerstone Volume from a list of imageIds.
   * Do NOT call cache.purgeCache() before/during load — it cancels in-flight volume chunks
   * (see BaseStreamingImageVolume.successCallback when loadStatus.cancelled).
   */
  public async createAndCacheVolume(
    volumeId: string,
    imageIds: string[],
    onProgress?: VolumeProgressCallback
  ): Promise<any> {
    this.ensureVolumeLoader();

    try {
      const cachedVolume = cache.getVolume(volumeId);
      if (cachedVolume) {
        if (onProgress) {
          onProgress({
            volumeId,
            framesLoaded: imageIds.length,
            framesTotal: imageIds.length,
            percentage: 100,
          });
        }
        return cachedVolume;
      }

      if (onProgress) {
        const existing = this.callbacks.get(volumeId) || [];
        this.callbacks.set(volumeId, [...existing, onProgress]);
      }

      const volume = await volumeLoader.createAndCacheVolume(volumeId, {
        imageIds,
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

  private waitUntilVolumeReady(volume: any, volumeId: string, _totalFrames: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (volume.loadStatus?.loaded) {
        resolve();
        return;
      }

      const maxWaitMs = 300000; // 5 min for large series
      const start = Date.now();
      let settled = false;

      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearInterval(poll);
        eventTarget.removeEventListener(Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, onCompleted);
        eventTarget.removeEventListener(Enums.Events.VOLUME_LOADED_FAILED, onFailed);
        fn();
      };

      const onCompleted = (evt: any) => {
        if (evt.detail?.volumeId === volumeId) {
          finish(() => resolve());
        }
      };

      const onFailed = (evt: any) => {
        if (evt.detail?.volumeId === volumeId) {
          finish(() => reject(new Error(evt.detail?.error?.message || 'MPR: volume load failed')));
        }
      };

      const poll = setInterval(() => {
        if (volume.loadStatus?.loaded) {
          finish(() => resolve());
          return;
        }
        if (Date.now() - start > maxWaitMs) {
          finish(() => reject(new Error('MPR: volume load timed out')));
        }
      }, 200);

      eventTarget.addEventListener(Enums.Events.IMAGE_VOLUME_LOADING_COMPLETED, onCompleted);
      eventTarget.addEventListener(Enums.Events.VOLUME_LOADED_FAILED, onFailed);
    });
  }

  public hasVolume(volumeId: string): boolean {
    return !!cache.getVolume(volumeId);
  }

  public purgeVolume(volumeId: string) {
    try {
      cache.removeVolumeLoadObject(volumeId);
    } catch {
      /* ignore */
    }
    this.callbacks.delete(volumeId);
  }
}
