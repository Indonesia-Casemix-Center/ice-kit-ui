/**
 * OHIF-style initial Window/Level for MPR volume viewports:
 * 1) Prefer DICOM Window Center/Width (0028,1050 / 0028,1051) when present and valid
 * 2) Else infer from modality + series description (MR T2 vs T1, CT lung vs brain, etc.)
 */

export type MprInitialWindowLevel = {
  windowWidth: number;
  windowCenter: number;
  /** Matches WL_PRESETS name or 'DICOM' */
  presetName: string;
};

export function hasDicomWindowInMetadata(metadata?: Record<string, unknown> | null): boolean {
  return parseDicomWindow(metadata ?? undefined) !== null;
}

function parseDicomWindow(metadata: Record<string, unknown> | null | undefined): {
  ww: number;
  wc: number;
} | null {
  if (!metadata) return null;
  const rawWC = (metadata as any)?.['00281050']?.Value?.[0];
  const rawWW = (metadata as any)?.['00281051']?.Value?.[0];
  const wc = rawWC != null ? Number(rawWC) : NaN;
  const ww = rawWW != null ? Number(rawWW) : NaN;
  if (!Number.isFinite(wc) || !Number.isFinite(ww) || ww <= 0) return null;
  return { ww, wc };
}

export function getInitialMprWindowLevel(
  modality?: string | null,
  firstInstanceMetadata?: Record<string, unknown> | null,
  seriesDescription?: string | null
): MprInitialWindowLevel {
  const fromTags = parseDicomWindow(firstInstanceMetadata ?? undefined);
  if (fromTags) {
    return {
      windowWidth: fromTags.ww,
      windowCenter: fromTags.wc,
      presetName: 'DICOM',
    };
  }

  const mod = (modality || '').toUpperCase();
  const desc = (seriesDescription || '').toLowerCase();

  if (mod === 'MR') {
    if (/\bt1\b|t1\s|spgr|mprage|vibe|ffe\b/i.test(desc)) {
      return { windowWidth: 1000, windowCenter: 500, presetName: 'MR T1' };
    }
    if (/\bt2\b|flair\b|pd\b|dw\b|adc\b|swi\b|gre\b/i.test(desc)) {
      return { windowWidth: 1500, windowCenter: 750, presetName: 'MR T2' };
    }
    return { windowWidth: 1500, windowCenter: 750, presetName: 'MR T2' };
  }

  if (mod === 'CT') {
    if (/\blung\b|thorax|chest|pulm/i.test(desc)) {
      return { windowWidth: 1500, windowCenter: -600, presetName: 'CT Lung' };
    }
    if (/\bbrain\b|kepala|head|skull|cran/i.test(desc)) {
      return { windowWidth: 80, windowCenter: 40, presetName: 'CT Brain' };
    }
    if (/\bbone\b|skeletal|spine\s*ct/i.test(desc)) {
      return { windowWidth: 2000, windowCenter: 300, presetName: 'CT Bone' };
    }
    if (/\bliver\b|hepat/i.test(desc)) {
      return { windowWidth: 150, windowCenter: 30, presetName: 'CT Liver' };
    }
    if (/\bmediast/i.test(desc)) {
      return { windowWidth: 350, windowCenter: 50, presetName: 'CT Mediastinum' };
    }
    return { windowWidth: 400, windowCenter: 50, presetName: 'CT Abdomen' };
  }

  if (mod === 'PT' || mod === 'NM') {
    return { windowWidth: 5, windowCenter: 2.5, presetName: 'Auto' };
  }

  return { windowWidth: 2000, windowCenter: 400, presetName: 'Auto' };
}
