import { tteLabels } from './labels/tte';
import { costLabels } from './labels/cost';
import { claimLabels } from './labels/claim';
import { dicomLabels } from './labels/dicom';
import { commonLabels } from './labels/common';
import { viewerLabels } from './labels/viewer';
import { historyLabels } from './labels/history';
import { emrDocsLabels } from './labels/emr-docs';
import { emrNotesLabels } from './labels/emr-notes';
import { emrDialogsLabels } from './labels/emr-dialogs';
import { emrRenderersLabels } from './labels/emr-renderers';

export * from './labels/tte';
export * from './labels/cost';
export * from './labels/claim';
export * from './labels/dicom';
export * from './labels/common';
export * from './labels/viewer';
export * from './labels/history';
export * from './labels/emr-docs';
export * from './labels/emr-notes';
export * from './labels/emr-dialogs';
export * from './labels/emr-renderers';

/**
 * Default (Indonesian) UI labels. Keys are grouped by area (`viewer.*`, `emr.*`, `cost.*`,
 * `claim.*`, `dicom.*`, `history.*`, `tte.*`, `common.*`). Populated incrementally while
 * hardcoded strings are extracted (see docs/modules/12-i18n-labels-tests-fixtures.md).
 */
export const defaultLabels: Record<string, string> = {
  ...commonLabels,
  ...tteLabels,
  ...viewerLabels,
  ...historyLabels,
  ...costLabels,
  ...claimLabels,
  ...dicomLabels,
  ...emrDocsLabels,
  ...emrNotesLabels,
  ...emrDialogsLabels,
  ...emrRenderersLabels,
};
