import { metaData, imageLoader, volumeLoader, init as csRenderInit } from '@cornerstonejs/core';
import dicomImageLoader, { init as dicomImageLoaderInit } from '@cornerstonejs/dicom-image-loader';
import { cornerstoneStreamingImageVolumeLoader } from '@cornerstonejs/streaming-image-volume-loader';
import {
  addTool,
  PanTool,
  ZoomTool,
  WindowLevelTool,
  StackScrollTool,
  init as csToolsInit,
} from '@cornerstonejs/tools';

let initialized = false;

type CornerstoneAuth = {
  withCredentials: boolean;
  getHeaders?: () => Record<string, string>;
};

let auth: CornerstoneAuth = { withCredentials: true };

/** Auth for Cornerstone's XHR image loading. Call before `initCornerstone()`. */
export function configureCornerstoneAuth(next: Partial<CornerstoneAuth>) {
  auth = { ...auth, ...next };
}

// Helper to get tag values from DICOM JSON
function getTagValue(metadata: any, tag: string, defaultValue?: any): any {
  if (!metadata) return defaultValue;
  const entry = metadata[tag];
  if (!entry || !entry.Value || !Array.isArray(entry.Value) || entry.Value.length === 0) {
    return defaultValue;
  }
  return entry.Value;
}

function getTagValueSingle(metadata: any, tag: string, defaultValue?: any): any {
  const val = getTagValue(metadata, tag);
  return val && val.length > 0 ? val[0] : defaultValue;
}

function getTagValueSingleNumber(
  metadata: any,
  tag: string,
  defaultValue?: number
): number | undefined {
  const val = getTagValue(metadata, tag);
  if (val && val.length > 0) {
    const num = Number(val[0]);
    return isNaN(num) ? defaultValue : num;
  }
  return defaultValue;
}

export async function initCornerstone() {
  if (initialized) return;

  // 1. Initialize Cornerstone Core
  await csRenderInit();

  // 2. Initialize Cornerstone Tools
  await csToolsInit();

  // Basic initialization for DICOM image loader
  const maxWebWorkers = Math.max(
    navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 1 : 4,
    1
  );
  dicomImageLoaderInit({
    maxWebWorkers,
    decodeConfig: {
      convertFloatPixelDataToInt: false,
    },
    beforeSend(xhr: XMLHttpRequest) {
      xhr.withCredentials = auth.withCredentials;
      Object.entries(auth.getHeaders?.() ?? {}).forEach(([name, value]) => {
        xhr.setRequestHeader(name, value);
      });
    },
  });

  // Register volume loader for MPR
  volumeLoader.registerUnknownVolumeLoader(cornerstoneStreamingImageVolumeLoader as any);
  volumeLoader.registerVolumeLoader(
    'cornerstoneStreamingImageVolume',
    cornerstoneStreamingImageVolumeLoader as any
  );

  // Register basic tools
  addTool(PanTool);
  addTool(ZoomTool);
  addTool(WindowLevelTool);
  addTool(StackScrollTool);

  // Register WADO-RS and WADO-URI image loaders
  const loader = dicomImageLoader as any;
  if (loader.wadors && loader.wadors.loadImage) {
    imageLoader.registerImageLoader('wadors', loader.wadors.loadImage);
  }
  if (loader.wadouri && loader.wadouri.loadImage) {
    imageLoader.registerImageLoader('wadouri', loader.wadouri.loadImage);
  }

  // Register custom metadata provider to map raw DICOM JSON to Cornerstone modules
  metaData.addProvider((type: string, query: string) => {
    if (query.startsWith('wadouri:')) {
      return undefined;
    }
    try {
      let metadata = loader.wadors.metaDataManager.get(query);

      // Fallback: try adding wadors: prefix if missing
      if (!metadata && !query.startsWith('wadors:')) {
        const queryWithWadors = `wadors:${query}`;
        metadata = loader.wadors.metaDataManager.get(queryWithWadors);
      }

      // Fallback: try removing wadors: prefix if missing
      if (!metadata && query.startsWith('wadors:')) {
        const queryWithoutWadors = query.replace('wadors:', '');
        metadata = loader.wadors.metaDataManager.get(queryWithoutWadors);
      }

      // --- IMAGE PIXEL MODULE ---
      if (type === 'imagePixelModule') {
        const pixelDefaults = {
          samplesPerPixel: 1,
          photometricInterpretation: 'MONOCHROME2',
          rows: 512,
          columns: 512,
          bitsAllocated: 16,
          bitsStored: 16,
          highBit: 15,
          pixelRepresentation: 0,
          windowCenter: 400,
          windowWidth: 2000,
        };

        if (!metadata) {
          return pixelDefaults;
        }

        const rawWC = getTagValue(metadata, '00281050', [undefined])[0];
        const rawWW = getTagValue(metadata, '00281051', [undefined])[0];
        const parsedWC = rawWC != null ? Number(rawWC) : undefined;
        const parsedWW = rawWW != null ? Number(rawWW) : undefined;

        const bitsStored =
          getTagValueSingleNumber(metadata, '00280101') ?? pixelDefaults.bitsStored;

        let finalWC = parsedWC;
        let finalWW = parsedWW;

        if (finalWC === undefined || finalWW === undefined || isNaN(finalWC) || isNaN(finalWW)) {
          if (bitsStored <= 8) {
            finalWC = 128;
            finalWW = 256;
          } else {
            finalWC = undefined;
            finalWW = undefined;
          }
        }

        return {
          samplesPerPixel:
            getTagValueSingleNumber(metadata, '00280002') ?? pixelDefaults.samplesPerPixel,
          photometricInterpretation:
            getTagValueSingle(metadata, '00280004') || pixelDefaults.photometricInterpretation,
          rows: getTagValueSingleNumber(metadata, '00280010') ?? pixelDefaults.rows,
          columns: getTagValueSingleNumber(metadata, '00280011') ?? pixelDefaults.columns,
          bitsAllocated:
            getTagValueSingleNumber(metadata, '00280100') ?? pixelDefaults.bitsAllocated,
          bitsStored,
          highBit: getTagValueSingleNumber(metadata, '00280102') ?? pixelDefaults.highBit,
          pixelRepresentation:
            getTagValueSingleNumber(metadata, '00280103') ?? pixelDefaults.pixelRepresentation,
          windowCenter: finalWC,
          windowWidth: finalWW,
        };
      }

      // --- IMAGE PLANE MODULE ---
      if (type === 'imagePlaneModule') {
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
          frameOfReferenceUID: '1.2.3.4.5.6.7',
          columns: 512,
          rows: 512,
        };

        if (!metadata) {
          return planeDefaults;
        }

        const iop = getTagValue(metadata, '00200037', planeDefaults.imageOrientationPatient);
        const ipp = getTagValue(metadata, '00200032', planeDefaults.imagePositionPatient);
        const ps = getTagValue(metadata, '00280030', planeDefaults.pixelSpacing);

        const iopNum = iop.map((v: any) => Number(v));
        const ippNum = ipp.map((v: any) => Number(v));
        const psNum = ps.map((v: any) => Number(v));

        return {
          columnCosines: iopNum.slice(3, 6),
          rowCosines: iopNum.slice(0, 3),
          imageOrientationPatient: iopNum,
          imagePositionPatient: ippNum,
          pixelSpacing: psNum,
          columnPixelSpacing: psNum[1],
          rowPixelSpacing: psNum[0],
          sliceThickness:
            getTagValueSingleNumber(metadata, '00180050') ?? planeDefaults.sliceThickness,
          sliceLocation:
            getTagValueSingleNumber(metadata, '00201041') ?? planeDefaults.sliceLocation,
          frameOfReferenceUID:
            getTagValueSingle(metadata, '00200052') || planeDefaults.frameOfReferenceUID,
          columns: getTagValueSingleNumber(metadata, '00280011') ?? planeDefaults.columns,
          rows: getTagValueSingleNumber(metadata, '00280010') ?? planeDefaults.rows,
        };
      }

      if (type === 'voiLutModule') {
        if (!metadata) return undefined;
        const rawWC = getTagValue(metadata, '00281050', []);
        const rawWW = getTagValue(metadata, '00281051', []);
        if (!rawWC.length || !rawWW.length) return undefined;

        const wc = rawWC.map((v: any) => Number(v)).filter((n: number) => !isNaN(n));
        const ww = rawWW.map((v: any) => Number(v)).filter((n: number) => !isNaN(n) && n > 0);
        if (!wc.length || !ww.length) return undefined;

        return {
          windowCenter: wc,
          windowWidth: ww,
        };
      }

      if (type === 'generalSeriesModule') {
        if (!metadata) return undefined;
        return {
          modality: getTagValueSingle(metadata, '00080060'),
          seriesInstanceUID: getTagValueSingle(metadata, '0020000E'),
          seriesNumber: getTagValueSingleNumber(metadata, '00200011'),
          studyInstanceUID: getTagValueSingle(metadata, '0020000D'),
        };
      }

      if (type === 'instance') {
        return metadata;
      }
    } catch (err) {
      console.error('[Cornerstone] Metadata provider error:', err);
      if (type === 'imagePixelModule') {
        return {
          samplesPerPixel: 1,
          photometricInterpretation: 'MONOCHROME2',
          rows: 512,
          columns: 512,
          bitsAllocated: 16,
          bitsStored: 16,
          highBit: 15,
          pixelRepresentation: 0,
          windowCenter: 400,
          windowWidth: 2000,
        };
      }
    }

    return undefined;
  }, 10000); // High priority

  initialized = true;
}
