import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Tag, DateTime } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  entriesFrom,
  getPractitionerName,
  getFriendlyCodeSystemName,
  getEncounterIdFromResources,
} from '~/integrated-viewer/utils/fhir-helpers';

import { DocumentTteSection } from '../document-tte-section';
import { ResourceActionsMenu } from './resource-actions-menu';
import { BaseResourceRenderer } from './base-resource-renderer';

type SPRIRendererProps = {
  resource: any;
  everything?: any[];
};
export function SPRIRenderer({ resource, everything = [] }: SPRIRendererProps) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything);
  const authoredOn = resource.authoredOn;
  const authoredOnDateValid =
    authoredOn != null && authoredOn !== '' && !Number.isNaN(new Date(authoredOn).getTime());
  const orderDetailText = resource.orderDetail?.[0]?.text?.trim();
  const reasonCodeText = resource.reasonCode?.[0]?.text?.trim();
  const reasonCodeCodings = resource.reasonCode?.[0]?.coding ?? [];
  const requesterName = getPractitionerName(resource.requester, everything);

  return (
    <Box>
      <BaseResourceRenderer
        sx={{ mb: -3 }}
        resource={resource}
        actions={
          <ResourceActionsMenu
            payload={resource}
            historyContext={{
              encounterId: encounterId ?? '',
              encounterResources: entriesFrom(everything),
            }}
          />
        }
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '2fr 2fr' },
        }}
      >
        <Box>
          <Typography variant="h4" color="primary">
            {t('emr.renderers.spri.spriTitle', 'Surat Perintah Rawat Inap')}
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
              {t('emr.renderers.spri.createdBy', 'DIBUAT OLEH')}
            </Typography>
            <Typography variant="body2">{requesterName || '-'}</Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.spri.docDate', 'TANGGAL DOKUMEN')}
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
              {t('emr.renderers.spri.status', 'STATUS')}
            </Typography>
            <Typography variant="body2">
              <Tag>{resource.status || '-'}</Tag>
            </Typography>
          </Box>
          <DocumentTteSection
            targetResource={resource}
            entriesOrEnc={everything}
            encounterId={encounterId ?? ''}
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
              {t('emr.renderers.spri.inpatientIndication', 'INDIKASI RAWAT INAP')}
            </Typography>
            <Typography variant="body2">{reasonCodeText}</Typography>
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.spri.coding', 'CODING')}
            </Typography>
            {reasonCodeCodings && reasonCodeCodings.length > 0 ? (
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
              <Typography variant="body2">-</Typography>
            )}
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.spri.actionPlanNarrative', 'NARASI RENCANA TINDAKAN')}
            </Typography>
            <Typography variant="body2">{orderDetailText}</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
