import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { Tag, softSx, DateTime } from '~/ui';
import { fNumber } from '~/shared/format-number';
import { useLabels } from '~/provider/ice-kit-provider';

type ImagingStudyRendererProps = {
  resource: any;
  options?: {
    onOpenDicom?: (is: any) => void;
    studyObservationsCache?: Record<string, any[]>;
    studyReportsCache?: Record<string, any[]>;
    extractStudyUid?: (identifiers: any[]) => string | null;
  };
};
export function ImagingStudyRenderer({ resource, options }: ImagingStudyRendererProps) {
  const t = useLabels();
  const studyUid = options?.extractStudyUid?.(resource.identifier || []);
  // const studyId = resource.id;
  // const obsForStudy = options?.studyObservationsCache?.[studyId] || [];
  // const drForStudy = options?.studyReportsCache?.[studyId] || [];
  const modality = resource.modality?.map((m: any) => m.code) || [];

  const accession_no = (() => {
    if (!Array.isArray(resource.identifier)) return '';
    const acsnId = resource.identifier.find((it: any) => {
      const hasAcsnType = it.type?.coding?.some(
        (c: any) => c.code === 'ACSN' || c.code?.toLowerCase() === 'acsn'
      );
      const hasAcsnSystem = it.system && it.system.toString().toLowerCase().includes('/acsn/');
      return hasAcsnType || hasAcsnSystem;
    });
    return acsnId?.value || '';
  })();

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
        {/* <Typography variant="body2">{display}</Typography> */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr 1fr' },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.imagingStudy.imagingStudy', 'IMAGING STUDY')}
            </Typography>
            <Typography variant="body2">
              {resource.description || `ImagingStudy ${studyUid ?? resource.id}`}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.imagingStudy.accessionNumber', 'ACCESSION NUMBER')}
            </Typography>
            <Typography variant="body2">{accession_no}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.imagingStudy.modality', 'MODALITY')}
            </Typography>
            <Typography variant="body2" sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {modality.length > 0 ? (
                modality.map((code: string, index: number) => <Tag key={index}>{code}</Tag>)
              ) : (
                <Tag>-</Tag>
              )}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.imagingStudy.time', 'WAKTU')}
            </Typography>
            <Typography variant="body2">
              {resource.started ? (
                <DateTime date={resource.started} format="DD MMM YYYY HH:mm" />
              ) : (
                '-'
              )}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.imagingStudy.status', 'STATUS')}
            </Typography>
            <Typography variant="body2">
              <Tag>{resource.status}</Tag>
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.imagingStudy.seriesInstances', '# SERIES / # INSTANCES')}
            </Typography>
            <Typography variant="body2">
              {fNumber(resource.numberOfSeries)} / {fNumber(resource.numberOfInstances)}
            </Typography>
          </Box>
        </Box>
        <Box my={1}>
          {options?.onOpenDicom ? (
            <Button
              variant="text"
              color="primary"
              size="small"
              sx={softSx('primary')}
              onClick={() => options.onOpenDicom?.(resource)}
            >
              {modality.some((m: string) => m?.toUpperCase() === 'DOC')
                ? t('emr.renderers.imagingStudy.viewDocument', 'View Document')
                : t('emr.renderers.imagingStudy.viewImages', 'View Images')}
            </Button>
          ) : (
            ''
          )}
        </Box>
      </Box>
    </Box>
  );

  // return (
  //   <Box>
  //     <Typography variant="body2"><strong>{resource.description || `ImagingStudy ${studyUid ?? resource.id}`}</strong></Typography>
  //     <Typography variant="caption" color="text.secondary">
  //       Modality: {modality.join(', ')} • Series: {resource.series?.length ?? 0} • Instances: {resource.numberOfInstances ?? '-'}
  //     </Typography>
  //     <Typography variant="caption" color="text.secondary">
  //       Study ID: {studyId}{studyUid ? ` • UID: ${studyUid}` : ''}
  //     </Typography>
  //     <Box my={1}>
  //       {
  //         options?.onOpenDicom ? (
  //           <Button variant="outlined" size="small" onClick={() => options.onOpenDicom?.(resource)}>
  //             View Images
  //           </Button>
  //         ) : ''
  //       }
  //     </Box>

  //     {Array.isArray(drForStudy) && drForStudy.length > 0 && (
  //       <Box sx={{ mt: 1 }}>
  //         <Typography variant="caption">Diagnostic Reports:</Typography>
  //         {drForStudy.map((r: any) => (
  //           <Typography key={r.id} variant="caption" color="text.secondary" sx={{ display: 'block' }}>
  //             {r.code?.coding?.[0]?.display || r.code?.text || r.id} • {r.status} • {prettyDate(r.issued)}
  //           </Typography>
  //         ))}
  //       </Box>
  //     )}

  //     {Array.isArray(obsForStudy) && obsForStudy.length > 0 && (
  //       <Box sx={{ mt: 1 }}>
  //         <Typography variant="caption">Observations:</Typography>
  //         {obsForStudy.map((o: any) => (
  //           <Typography key={o.id} variant="caption" color="text.secondary" sx={{ display: 'block' }}>
  //             {o.code?.coding?.[0]?.display || o.code?.text || o.id} • {o.valueQuantity ? `${o.valueQuantity.value} ${o.valueQuantity.unit || ''}` : (o.valueString || '')}
  //             {Array.isArray(o.referenceRange) && o.referenceRange.length > 0 && (
  //               <span> • Normal: {o.referenceRange.map((rr: any) => rr.text || `${rr.low?.value ?? ''}${rr.low && rr.high ? ' - ' : ''}${rr.high?.value ?? ''}`).join('; ')}</span>
  //             )}
  //           </Typography>
  //         ))}
  //       </Box>
  //     )}
  //   </Box>
  // );
}
