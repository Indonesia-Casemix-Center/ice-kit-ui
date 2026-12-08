import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useLabels } from '~/provider/ice-kit-provider';
import { Tag, Icon, DateTime, CopyableChip } from '~/ui';
import {
  getPractitionerName,
  getEncounterIdFromResources,
} from '~/integrated-viewer/utils/fhir-helpers';

import { DocumentTteSection } from '../document-tte-section';

type DocumentReferenceRendererProps = {
  resource: any;
  everything?: any[];
};

export function DocumentReferenceRenderer({
  resource,
  everything = [],
}: DocumentReferenceRendererProps) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything) ?? '';

  const docDate = resource.date;
  const docDateValid =
    docDate != null && docDate !== '' && !Number.isNaN(new Date(docDate).getTime());

  const status = resource.status || resource.docStatus || '-';

  // Extract author display or lookup practitioner
  const authorDisplay =
    resource.author?.[0]?.display ||
    getPractitionerName(resource.author?.[0], everything) ||
    resource.custodian?.display ||
    '-';

  // Prescription number: prefer masterIdentifier (e.g. NRN) or identifier
  const masterIdentifier = resource.masterIdentifier?.value;
  const officialIdentifier = resource.identifier?.find(
    (id: any) => id.use === 'official' || id.value
  )?.value;
  const prescriptionNumber = masterIdentifier || officialIdentifier || resource.id;

  const description = resource.description || resource.type?.coding?.[0]?.display || 'E-Resep';

  const typeDisplay =
    resource.type?.coding?.[0]?.display || resource.type?.text || 'Prescription for medication';
  const typeCode = resource.type?.coding?.[0]?.code;

  // Content attachments (links to external URLs, WhatsApp, PDF, etc.)
  const contentItems = Array.isArray(resource.content) ? resource.content : [];

  return (
    <Box sx={{ py: 1 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '2fr 2fr' },
          mb: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" color="primary">
            {t('emr.renderers.documentReference.ePrescription', 'E-Resep')}
          </Typography>
          {prescriptionNumber && (
            <Typography variant="caption" color="text.secondary" component="div">
              {t('emr.renderers.documentReference.prescriptionNumber', 'No. Resep:')}{' '}
              <CopyableChip value={prescriptionNumber} />
            </Typography>
          )}
          {typeCode && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', fontSize: '0.75rem', mt: 0.25 }}
            >
              {typeDisplay} ({typeCode})
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '3fr 2fr 1fr 2fr' },
            gap: 0,
          }}
        >
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.documentReference.createdBy', 'DIBUAT OLEH')}
            </Typography>
            <Typography variant="body2">{authorDisplay}</Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.documentReference.docDate', 'TANGGAL DOKUMEN')}
            </Typography>
            <Typography variant="body2">
              {docDateValid ? <DateTime date={docDate} format="DD MMM YYYY HH:mm" /> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.documentReference.status', 'STATUS')}
            </Typography>
            <Typography variant="body2">
              <Tag>{status}</Tag>
            </Typography>
          </Box>
          <DocumentTteSection
            targetResource={resource}
            entriesOrEnc={everything}
            encounterId={encounterId}
          />
        </Box>
      </Box>

      {description && (
        <Box sx={{ pl: 1, pr: 2, mb: 1 }}>
          <Typography variant="caption" color="text.secondary">
            {t('emr.renderers.documentReference.instructionOrDescription', 'INSTRUKSI / DESKRIPSI')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {description}
          </Typography>
        </Box>
      )}

      {contentItems.length > 0 && (
        <Box sx={{ pl: 1, pr: 2, mt: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            {t('emr.renderers.documentReference.attachments', 'LAMPIRAN / TAUTAN')}
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {contentItems.map((item: any, idx: number) => {
              const att = item.attachment || {};
              const title =
                att.title ||
                item.format?.display ||
                `${t('emr.renderers.documentReference.attachmentItem', 'Lampiran')} ${idx + 1}`;
              const url = att.url;

              if (!url) {
                return (
                  <Tag key={idx} variant="soft" color="default">
                    {title}
                  </Tag>
                );
              }

              const isWhatsApp = url.includes('wa.me') || url.includes('whatsapp.com');

              return (
                <Link
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="none"
                >
                  <Tag
                    variant="soft"
                    color={isWhatsApp ? 'success' : 'info'}
                    startIcon={
                      <Icon
                        icon={isWhatsApp ? 'solar:chat-round-dots-bold' : 'eva:external-link-fill'}
                        width={14}
                      />
                    }
                    sx={{ cursor: 'pointer' }}
                  >
                    {title}
                  </Tag>
                </Link>
              );
            })}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
