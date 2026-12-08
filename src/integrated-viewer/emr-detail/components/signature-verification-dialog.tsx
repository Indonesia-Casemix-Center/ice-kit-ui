import { useMemo, useState, useEffect, type MouseEvent } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Accordion, { accordionClasses } from '@mui/material/Accordion';

import { useTte } from '~/tte/use-tte';
import { Icon, neutralBg, CopyableChip } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import { prettyDate } from '../../utils';
import {
  buildMapEmbedUrl,
  decodeSignatureDataToJwt,
  validateProvenanceSignature,
  extractSigningLocationFromProvenance,
} from '../../utils/provenance-helpers';

type SignatureVerificationDialogProps = {
  open: boolean;
  onClose: () => void;
  provenance: any | null;
  targetResource: any | null;
  onResetSuccess?: () => void;
};

export function SignatureVerificationDialog({
  open,
  onClose,
  provenance,
  targetResource,
  onResetSuccess,
}: SignatureVerificationDialogProps) {
  const t = useLabels();
  const { enabled: tteEnabled, adapter: tteAdapter } = useTte();
  const [provenanceJsonOpen, setProvenanceJsonOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const targetResourceType =
    typeof targetResource?.resourceType === 'string' ? targetResource.resourceType : '';
  const targetResourceId = typeof targetResource?.id === 'string' ? targetResource.id : '';
  const targetSubject =
    typeof targetResource?.subject?.reference === 'string'
      ? targetResource.subject.reference
      : undefined;
  const canReset =
    tteEnabled &&
    Boolean(tteAdapter?.renderSignatureActions) &&
    Boolean(targetResourceType && targetResourceId && provenance);

  const validationResult =
    provenance && targetResource ? validateProvenanceSignature(provenance, targetResource) : null;

  const formattedProvenanceJson = useMemo(
    () => (provenance != null ? JSON.stringify(provenance, null, 2) : ''),
    [provenance]
  );

  const signingLocation = useMemo(
    () => extractSigningLocationFromProvenance(provenance),
    [provenance]
  );

  const decodedSignatureJwt = useMemo(() => {
    const signatureData = provenance?.signature?.[0]?.data;
    return typeof signatureData === 'string' ? decodeSignatureDataToJwt(signatureData) : null;
  }, [provenance]);

  const mapEmbedUrl = useMemo(
    () =>
      signingLocation
        ? buildMapEmbedUrl(signingLocation.latitude, signingLocation.longitude)
        : null,
    [signingLocation]
  );

  const targetReferences = useMemo((): string[] => {
    if (!Array.isArray(provenance?.target)) return [];

    return provenance.target
      .map((target: string | { reference?: string }) =>
        typeof target === 'string' ? target : target?.reference
      )
      .filter(
        (reference: string | undefined): reference is string =>
          typeof reference === 'string' && reference.length > 0
      );
  }, [provenance]);

  useEffect(() => {
    if (!open) {
      setProvenanceJsonOpen(false);
      setCopied(false);
    }
  }, [open]);

  const handleCopyProvenance = async (event: MouseEvent) => {
    event.stopPropagation();
    if (!formattedProvenanceJson) return;

    try {
      await navigator.clipboard.writeText(formattedProvenanceJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icon
            icon={
              validationResult?.isValid ? 'solar:check-circle-bold' : 'solar:danger-triangle-bold'
            }
            width={24}
            sx={{
              color: validationResult?.isValid ? 'success.main' : 'warning.main',
            }}
          />
          {t('emr.dialogs.signatureVerification', 'Signature Verification')}
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {validationResult ? (
          <Box>
            <Box sx={{ mb: 3 }}>
              {/* <Tag
                variant="filled"
                color={validationResult.isValid ? 'success' : 'warning'}
                sx={{ mb: 2 }}
              >
                {validationResult.isValid ? 'Valid' : 'Invalid'}
              </Tag> */}
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {validationResult.message}
              </Typography>
              {decodedSignatureJwt && (
                <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
                  {/* <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    Signature Data
                  </Typography> */}
                  <Box
                    sx={{
                      minWidth: 0,
                      maxWidth: '100%',
                      overflow: 'hidden',
                      '& > span': { display: 'block', minWidth: 0, maxWidth: '100%' },
                    }}
                  >
                    <CopyableChip
                      value={decodedSignatureJwt}
                      tooltipText={decodedSignatureJwt}
                      sx={{
                        maxWidth: '100%',
                        width: '100%',
                        '& .MuiChip-label': {
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          display: 'block',
                        },
                      }}
                    />
                  </Box>
                </Box>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            <Stack spacing={2}>
              {validationResult.signer && (
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    {t('emr.dialogs.signedBy', 'Signed By')}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {validationResult.signer}{' '}
                    {validationResult.kid && (
                      <span>
                        <CopyableChip value={validationResult.kid} />
                      </span>
                    )}
                  </Typography>
                </Box>
              )}

              {validationResult.signedDate && (
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    {t('emr.dialogs.signedDate', 'Signed Date')}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {prettyDate(validationResult.signedDate)}
                  </Typography>
                </Box>
              )}

              {validationResult.signatureType && (
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    {t('emr.dialogs.signatureType', 'Signature Type')}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {validationResult.signatureType}
                  </Typography>
                </Box>
              )}

              {targetReferences.length > 0 && (
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    {t('emr.dialogs.targetReference', 'Target Reference')}
                  </Typography>
                  <Stack spacing={0.75} alignItems="flex-start">
                    {targetReferences.map((reference) => (
                      <CopyableChip key={reference} value={reference} tooltipText={reference} />
                    ))}
                  </Stack>
                </Box>
              )}

              {signingLocation && mapEmbedUrl && (
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    {t('emr.dialogs.signingLocation', 'Signing Location')}
                  </Typography>
                  {signingLocation.display && (
                    <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                      {signingLocation.display}
                    </Typography>
                  )}
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 1 }}
                  >
                    {signingLocation.latitude.toFixed(6)}, {signingLocation.longitude.toFixed(6)}
                  </Typography>
                  <Box
                    component="iframe"
                    title={
                      signingLocation.display ||
                      t('emr.dialogs.signingLocationMap', 'Signing location map')
                    }
                    src={mapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    sx={{
                      width: '100%',
                      height: 220,
                      border: 0,
                      borderRadius: 1,
                      bgcolor: neutralBg,
                    }}
                  />
                </Box>
              )}

              {provenance && (
                <Accordion
                  expanded={provenanceJsonOpen}
                  onChange={(_, expanded) => setProvenanceJsonOpen(expanded)}
                  disableGutters
                  elevation={0}
                  sx={{
                    width: '100%',
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                    borderRadius: 1,
                    '&::before': { display: 'none' },
                    [`&.${accordionClasses.expanded}`]: {
                      margin: 0,
                    },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<Icon icon="eva:arrow-ios-downward-fill" width={20} />}
                    sx={{ minHeight: 48, '& .MuiAccordionSummary-content': { my: 1 } }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        pr: 1,
                      }}
                    >
                      <Typography variant="subtitle2">
                        {t('emr.dialogs.provenanceJson', 'Provenance JSON')}
                      </Typography>
                      {provenanceJsonOpen && (
                        <Tooltip
                          title={
                            copied
                              ? t('common.copied', 'Copied!')
                              : t('emr.dialogs.copyToClipboard', 'Copy to clipboard')
                          }
                        >
                          <IconButton
                            size="small"
                            onClick={(event) => void handleCopyProvenance(event)}
                          >
                            <Icon
                              icon={
                                (copied ? 'eva:checkmark-fill' : 'eva:copy-fill') as 'eva:copy-fill'
                              }
                              width={18}
                              height={18}
                            />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0, px: 0, pb: 0 }}>
                    <Paper
                      square
                      elevation={0}
                      sx={{
                        p: 2,
                        bgcolor: 'background.default',
                        borderTop: (theme) => `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      <Box
                        component="pre"
                        sx={{
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          fontSize: '0.8rem',
                          margin: 0,
                        }}
                      >
                        {formattedProvenanceJson || t('common.noData', 'No data')}
                      </Box>
                    </Paper>
                  </AccordionDetails>
                </Accordion>
              )}
            </Stack>
          </Box>
        ) : (
          <Typography>
            {t('emr.dialogs.noValidationData', 'No validation data available')}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        {canReset
          ? tteAdapter?.renderSignatureActions?.({
              resourceType: targetResourceType,
              resourceId: targetResourceId,
              subject: targetSubject,
              provenance,
              onDone: () => {
                onResetSuccess?.();
                onClose();
              },
            })
          : null}
        <Button variant="outlined" color="inherit" onClick={onClose}>
          {t('common.close', 'Tutup')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
