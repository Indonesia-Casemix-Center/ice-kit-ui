import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';

import { useLabels } from '~/provider/ice-kit-provider';

import { ResourceRenderer } from './resource-renderer';

type OtherDocumentsCardProps = {
  imagingStudies: any[];
  options?: {
    onOpenDicom?: (is: any) => void;
    studyObservationsCache?: Record<string, any[]>;
    studyReportsCache?: Record<string, any[]>;
    extractStudyUid?: (identifiers: any[]) => string | null;
  };
  everything?: any[];
};

export function isDocImagingStudyWithoutServiceRequest(resource: any): boolean {
  if (!resource || resource.resourceType !== 'ImagingStudy') return false;

  // Check modality code DOC
  const hasDocModality =
    Array.isArray(resource.modality) && resource.modality.some((m: any) => m?.code === 'DOC');

  if (!hasDocModality) return false;

  // Check basedOn reference to ServiceRequest
  const hasBasedOnServiceRequest =
    Array.isArray(resource.basedOn) &&
    resource.basedOn.some((ref: any) => {
      const referenceStr = typeof ref === 'string' ? ref : ref?.reference || '';
      return referenceStr.includes('ServiceRequest');
    });

  return !hasBasedOnServiceRequest;
}

export function OtherDocumentsCard({
  imagingStudies,
  options,
  everything = [],
}: OtherDocumentsCardProps) {
  const t = useLabels();
  if (!imagingStudies || imagingStudies.length === 0) return null;

  return (
    <Card sx={{ mb: 2, borderRadius: 2 }}>
      <CardContent>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" color="primary">
            {t('emr.docs.otherDocumentsTitle', 'Dokumen Lainnya')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {imagingStudies.map((study, idx) => (
            <ResourceRenderer
              key={study.id || `other-doc-${idx}`}
              resource={study}
              options={options}
              everything={everything}
            />
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}
