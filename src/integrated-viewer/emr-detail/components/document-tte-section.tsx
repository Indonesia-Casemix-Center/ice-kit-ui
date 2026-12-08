import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';
import { useOptionalFhirSimulationMode } from '~/integrated-viewer/contexts/fhir-simulation-mode-context';

import { TteStatusLabel } from './tte-status-label';
import { useProvenance } from '../hooks/use-provenance';
import { SignatureVerificationDialog } from './signature-verification-dialog';
import { useVersionScopedProvenance } from '../hooks/use-version-scoped-provenance';

export type DocumentTteReviewMode = 'live' | 'version';

type DocumentTteSectionProps = {
  targetResource: any;
  entriesOrEnc: any;
  encounterId: string;
  /**
   * `live` — bundle/cart ensure flow (default).
   * `version` — resolve TTE by Type/id/_history/{meta.versionId} for history review.
   */
  reviewMode?: DocumentTteReviewMode;
};

export function DocumentTteSection(props: DocumentTteSectionProps) {
  const isSimulation = useOptionalFhirSimulationMode();
  if (isSimulation) {
    return null;
  }

  return <DocumentTteSectionInner {...props} />;
}

function DocumentTteSectionInner({
  targetResource,
  entriesOrEnc,
  encounterId,
  reviewMode = 'live',
}: DocumentTteSectionProps) {
  const t = useLabels();
  const isVersionReview = reviewMode === 'version';

  const live = useProvenance(targetResource, entriesOrEnc, encounterId);
  const versionScoped = useVersionScopedProvenance(targetResource, {
    enabled: isVersionReview,
  });

  const {
    hasProvenance,
    hasSignatureData,
    tteStatus,
    contentChanged,
    provenanceResources,
    ensureSupported,
    signatureVerifyDialogOpen,
    handleVerifySignature,
    closeSignatureDialog,
    refreshProvenanceAfterReset,
  } = isVersionReview ? versionScoped : live;

  const resourceType = targetResource?.resourceType as string | undefined;
  const resourceId = targetResource?.id as string | undefined;
  const targetReference = resourceType && resourceId ? `${resourceType}/${resourceId}` : undefined;

  return (
    <>
      <Box
        sx={{ mt: 1 }}
        {...(targetReference ? { 'data-tte-target-reference': targetReference } : {})}
      >
        <Typography variant="caption" color="text.secondary">
          {t('emr.docs.tte', 'TTE')}
        </Typography>
        <Typography variant="body2">
          <TteStatusLabel
            status={tteStatus}
            createEnabled={ensureSupported}
            contentChanged={contentChanged}
            onVerify={hasSignatureData ? handleVerifySignature : undefined}
          />
        </Typography>
      </Box>

      {hasProvenance && hasSignatureData && provenanceResources.length > 0 && (
        <SignatureVerificationDialog
          open={signatureVerifyDialogOpen}
          onClose={closeSignatureDialog}
          provenance={provenanceResources[0]}
          targetResource={targetResource}
          onResetSuccess={refreshProvenanceAfterReset}
        />
      )}
    </>
  );
}
