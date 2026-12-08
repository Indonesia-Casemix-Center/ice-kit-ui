import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import CardContent from '@mui/material/CardContent';

import { useLabels } from '~/provider/ice-kit-provider';

import { useProvenance } from '../hooks/use-provenance';
import { CompositionHeader } from './composition-header';
import { KeyInformationGrid } from './key-information-grid';
import { CompositionSections } from './composition-sections';
import { SignatureVerificationDialog } from './signature-verification-dialog';

import type { parseComposition } from '../../utils';

type CompositionCardProps = {
  composition: any;
  compositionParsed: ReturnType<typeof parseComposition>;
  encounterResource: any;
  entries: any[];
  bundleEntries: any[];
};

export function CompositionCard({
  composition,
  compositionParsed,
  encounterResource,
  entries,
  bundleEntries,
}: CompositionCardProps) {
  const t = useLabels();
  const author = composition.author?.[0];
  const authorName =
    author?.display || author?.reference || t('emr.docs.unknown', 'Tidak diketahui');
  const date = composition.date || encounterResource?.period?.start;
  const status = composition.status;

  // Use Provenance hook for reusable Provenance features
  const {
    hasProvenance,
    tteStatus,
    signature,
    provenanceResources,
    signatureVerifyDialogOpen,
    handleVerifySignature,
    closeSignatureDialog,
    refreshProvenanceAfterReset,
  } = useProvenance(composition, entries);

  return (
    <>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <CompositionHeader
            title={
              compositionParsed.title ||
              composition.title ||
              t('emr.docs.medicalResume', 'Resume Medis')
            }
            type={composition.type?.coding?.[0]?.display || composition.type?.coding?.[0]?.code}
            status={status}
            date={date}
            authorName={authorName}
            payload={composition}
            hasProvenance={hasProvenance}
            provenanceLoading={tteStatus === 'checking'}
            signature={signature || undefined}
            onVerifySignature={hasProvenance ? handleVerifySignature : undefined}
          />

          <Divider sx={{ my: 2 }} />

          <KeyInformationGrid encounterResource={encounterResource} entries={entries} />

          <Divider sx={{ my: 2 }} />

          <CompositionSections
            sections={compositionParsed.sections || []}
            bundleEntries={bundleEntries}
          />
        </CardContent>
      </Card>

      {/* Signature Verification Dialog */}
      {hasProvenance && provenanceResources.length > 0 && (
        <SignatureVerificationDialog
          open={signatureVerifyDialogOpen}
          onClose={closeSignatureDialog}
          provenance={provenanceResources[0]}
          targetResource={composition}
          onResetSuccess={refreshProvenanceAfterReset}
        />
      )}
    </>
  );
}
