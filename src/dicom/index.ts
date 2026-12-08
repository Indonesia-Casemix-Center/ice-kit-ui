// Optional DICOM / Cornerstone entry: `import { DicomViewer } from '@indonesia-casemix-center/ice-kit-ui/dicom'`.
// Requires the optional @cornerstonejs/* peer dependencies. The main entry never imports these statically.
export { DicomViewer } from '~/integrated-viewer/emr-detail/components/dicom-viewer';
export {
  initCornerstone,
  configureCornerstoneAuth,
} from '~/integrated-viewer/utils/cornerstone-init';
