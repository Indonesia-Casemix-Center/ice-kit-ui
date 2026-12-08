import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Tag, DateTime } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  lookupRefResource,
  getEncounterIdFromResources,
} from '~/integrated-viewer/utils/fhir-helpers';

import { ResourceRenderer } from '../resource-renderer';
import { DocumentTteSection } from '../document-tte-section';

type DiagnosticReportRendererProps = {
  resource: any;
  everything: any[];
};

export function DiagnosticReportRenderer({ resource, everything }: DiagnosticReportRendererProps) {
  const t = useLabels();
  const encounterId = getEncounterIdFromResources(everything);
  const display = resource.code?.coding?.[0]?.display || resource.code?.text || 'DiagnosticReport';
  const status = resource.status;
  const issued = resource.issued;

  const results = resource.result;

  // Extract references from resource.result and get actual resources
  const resultReferences = Array.isArray(results)
    ? results.map((result: any) => result.reference || result).filter(Boolean)
    : [];

  const resultResources = resultReferences
    .map((ref: string) => lookupRefResource(ref, everything))
    .filter(Boolean);

  return (
    <Box>
      <Box
        sx={{
          pl: 2,
          pr: 3,
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr' },
            gap: 2,
          }}
        >
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.diagnosticReport.diagnosticReport', 'LAPORAN DIAGNOSTIK')}
            </Typography>
            <Typography variant="body2">{display}</Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.diagnosticReport.conclusion', 'KESIMPULAN')}
            </Typography>
            <Typography variant="body2">{resource.conclusion}</Typography>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr 1fr' },
            gap: 2,
          }}
        >
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.diagnosticReport.doctor', 'DOKTER')}
            </Typography>
            <Typography variant="body2">
              {/* {assessor && assessor.display ? assessor.display : '-'} */}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.diagnosticReport.reportDate', 'TANGGAL REPORT')}
            </Typography>
            <Typography variant="body2">
              {issued ? <DateTime date={issued} format="DD MMM YYYY HH:mm" /> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.diagnosticReport.status', 'STATUS')}
            </Typography>
            <Typography variant="body2">
              <Tag>{status}</Tag>
            </Typography>
          </Box>
          <DocumentTteSection
            targetResource={resource}
            entriesOrEnc={everything}
            encounterId={encounterId ?? ''}
          />
        </Box>
      </Box>

      {resultResources.length > 0 && (
        <Box
          sx={{
            mt: 2,
          }}
        >
          {resultResources.map((resultResource: any, idx: number) => (
            <ResourceRenderer
              key={resultResource.id || Math.random()}
              resource={resultResource}
              everything={everything}
              isOdd={idx % 2 === 1}
              asResult
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
