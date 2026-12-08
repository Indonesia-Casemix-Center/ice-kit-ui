export const VOLUME_VIEWPORT_ID = 'VOLUME_3D_VIEWPORT';
export const VOLUME_TOOL_GROUP_ID = 'volumeToolGroup';

export const ORTHO_VIEWPORTS = {
  AXIAL: 'VOLUME_ORTHO_AXIAL',
  SAGITTAL: 'VOLUME_ORTHO_SAGITTAL',
  CORONAL: 'VOLUME_ORTHO_CORONAL',
} as const;

/** Reference line colors for CrosshairsTool (aligned with MPR panel chips). */
export const ORTHO_VIEWPORT_REFERENCE_COLORS: Record<string, string> = {
  [ORTHO_VIEWPORTS.AXIAL]: 'rgb(0, 229, 255)',
  [ORTHO_VIEWPORTS.SAGITTAL]: 'rgb(118, 255, 3)',
  [ORTHO_VIEWPORTS.CORONAL]: 'rgb(255, 234, 0)',
};

export interface VolumeLayoutProps {
  imageIds: string[];
  seriesInstanceUID: string;
  onClose?: () => void;
  /** Called when the user asks to retry after a load error; the host remounts the layout. */
  onRequestReload?: () => void;
  /** DICOM Modality (0008,0060) e.g. CT, MR — drives default W/L when tags missing */
  modality?: string | null;
  /** First instance metadata (DICOM JSON) for Window Center/Width from study */
  firstInstanceMetadata?: Record<string, unknown> | null;
  /** Series description — MR/CT sub-type heuristics (e.g. Ax T2, CT Brain) */
  seriesDescription?: string | null;
}
