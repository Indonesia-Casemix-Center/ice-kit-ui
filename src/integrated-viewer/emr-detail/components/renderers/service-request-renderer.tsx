import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Tag, DateTime, CopyableChip } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  getPractitionerName,
  getFriendlyCodeSystemName,
  getEncounterIdFromResources,
} from '~/integrated-viewer/utils/fhir-helpers';

import { DocumentTteSection } from '../document-tte-section';

type ServiceRequestRendererProps = {
  resource: any;
  everything?: any[];
};

export function ServiceRequestRenderer({ resource, everything = [] }: ServiceRequestRendererProps) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything) ?? '';
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || 'Procedure';
  const code = resource.code?.coding?.[0]?.code || '-';
  const system = resource.code?.coding?.[0]?.system || '-';
  const performed = resource.occurrenceDateTime;
  const performedDateValid =
    performed != null && performed !== '' && !Number.isNaN(new Date(performed).getTime());
  const authoredOn = resource.authoredOn;
  const authoredOnDateValid =
    authoredOn != null && authoredOn !== '' && !Number.isNaN(new Date(authoredOn).getTime());
  const status = resource.status;
  const category = resource.category?.[0]?.coding?.[0]?.display || resource.category?.text || '-';
  const orderDetailText = resource.orderDetail?.[0]?.text?.trim();
  const hasOrderDetail = Boolean(orderDetailText);
  const reasonCodeDisplay =
    resource.reasonCode?.[0]?.text?.trim() ||
    resource.reasonCode?.[0]?.coding?.[0]?.display?.trim();
  const hasReasonCode = Boolean(reasonCodeDisplay);

  const requesterName = getPractitionerName(resource.requester, everything);
  const hasRequester = Boolean(requesterName);

  // Check if this is a Surat Rencana Kontrol (code: 185389009 - Follow-up visit)
  const isSuratKontrol =
    code === '185389009' || resource.code?.text?.toLowerCase().includes('kontrol');

  if (isSuratKontrol) {
    const noSuratKontrol =
      resource.identifier?.find((id: any) => id.value)?.value || resource.id || '-';
    const reasonCodeCodings = resource.reasonCode?.flatMap((rc: any) => rc.coding || []) || [];
    const poliTujuan = resource.locationReference?.[0]?.display || '-';
    const dpjp = resource.performer?.[0]?.display || requesterName || '-';
    const instruksi = resource.patientInstruction || resource.code?.text || '-';

    return (
      <Box>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '2fr 2fr' },
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h4" color="primary">
              {t('emr.renderers.serviceRequest.controlLetter', 'Surat Rencana Kontrol')}
            </Typography>
            <Typography variant="caption" color="text.secondary" component="div">
              {t('emr.renderers.serviceRequest.letterNumber', 'No. Surat:')}{' '}
              <CopyableChip value={noSuratKontrol} />
            </Typography>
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
                {t('emr.renderers.serviceRequest.createdBy', 'DIBUAT OLEH')}
              </Typography>
              <Typography variant="body2">{requesterName || '-'}</Typography>
            </Box>
            <Box sx={{ mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.docDate', 'TANGGAL DOKUMEN')}
              </Typography>
              <Typography variant="body2">
                {authoredOnDateValid ? (
                  <DateTime date={authoredOn} format="DD MMM YYYY HH:mm" />
                ) : (
                  '-'
                )}
              </Typography>
            </Box>
            <Box sx={{ mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.status', 'STATUS')}
              </Typography>
              <Typography variant="body2">
                <Tag>{status || '-'}</Tag>
              </Typography>
            </Box>
            <DocumentTteSection
              targetResource={resource}
              entriesOrEnc={everything}
              encounterId={encounterId}
            />
          </Box>
        </Box>

        <Box
          sx={{
            pl: 2,
            pr: 4,
            py: 0.5,
            pb: 1,
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr' },
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.destinationClinic', 'POLI TUJUAN')}
              </Typography>
              <Typography variant="body2">{poliTujuan}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.dpjpDoctor', 'DOKTER (DPJP)')}
              </Typography>
              <Typography variant="body2">{dpjp}</Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.controlDiagnosis', 'DIAGNOSA KONTROL')}
              </Typography>
              {reasonCodeCodings.length > 0 ? (
                reasonCodeCodings.map((coding: any, index: number) => (
                  <Typography
                    key={index}
                    variant="body2"
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
                  >
                    {coding.display || '-'}
                    {coding.code && <Tag>{coding.code}</Tag>}
                    {coding.system && (
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontSize: '0.65rem' }}
                      >
                        {getFriendlyCodeSystemName(coding.system)}
                      </Typography>
                    )}
                  </Typography>
                ))
              ) : (
                <Typography variant="body2">{reasonCodeDisplay || '-'}</Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.serviceRequest.controlInstruction', 'INSTRUKSI KONTROL')}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
              {instruksi}
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  // Default ServiceRequest rendering (e.g. Procedure, Referral, etc.)
  return (
    <Box>
      <Box
        sx={{
          pl: 2,
          pr: 4,
          py: 0.5,
          pb: 1,
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr 1fr' },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="body2" component="div">
              {display} <CopyableChip value={code} system={system !== '-' ? system : undefined} />{' '}
              <Typography
                component="span"
                variant="caption"
                sx={{ fontSize: '0.65rem' }}
                color="text.secondary"
              >
                {getFriendlyCodeSystemName(system)}
              </Typography>
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.serviceRequest.category', 'KATEGORI')}
            </Typography>
            <Typography variant="body2">{category}</Typography>
          </Box>
          {hasOrderDetail && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.orderDetail', 'ORDER DETAIL')}
              </Typography>
              <Typography variant="body2">{orderDetailText}</Typography>
            </Box>
          )}
          {hasReasonCode && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.reasonCode', 'REASON CODE')}
              </Typography>
              <Typography variant="body2">{reasonCodeDisplay}</Typography>
            </Box>
          )}
          {hasRequester && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.requester', 'REQUESTER')}
              </Typography>
              <Typography variant="body2">{requesterName}</Typography>
            </Box>
          )}
          {authoredOnDateValid && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.createdTime', 'WAKTU DIBUAT')}
              </Typography>
              <Typography variant="body2">
                <DateTime date={authoredOn} format="DD MMM YYYY HH:mm" />
              </Typography>
            </Box>
          )}
          {performedDateValid && (
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('emr.renderers.serviceRequest.timePerformed', 'WAKTU DIKERJAKAN')}
              </Typography>
              <Typography variant="body2">
                <DateTime date={performed} format="DD MMM YYYY HH:mm" />
              </Typography>
            </Box>
          )}
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.serviceRequest.status', 'STATUS')}
            </Typography>
            <Typography variant="body2">
              <Tag>{status}</Tag>
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
