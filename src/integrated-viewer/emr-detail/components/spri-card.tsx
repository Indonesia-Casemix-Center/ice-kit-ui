import type { FHIREncounter } from '~/shared/types/fhir';

import Box from '@mui/material/Box';
import { Card, CardContent } from '@mui/material';

import { Tag } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  KEMKES_SPRI_REQUEST_CODE,
  KEMKES_TERMINOLOGY_SYSTEM,
} from '~/shared/constants/terminology';

import { SPRIRenderer } from './renderers/spri-renderer';
import { getResourcesByTypeAndCode } from '../../utils/fhir-helpers';

export type SPRICardProps = {
  resources: any;
  onOpenRaw: (encounter: FHIREncounter) => void;
};

export function SPRICards({ resources, onOpenRaw }: SPRICardProps) {
  const t = useLabels();
  // Fix for getResourcesByTypeAndCode usage: provide required parameters
  // Assuming SPRI resources have resourceType 'DocumentReference' and known code
  // Adjust system and code to match project requirements
  const spriList = getResourcesByTypeAndCode(
    resources,
    'ServiceRequest',
    KEMKES_SPRI_REQUEST_CODE,
    KEMKES_TERMINOLOGY_SYSTEM
  );

  if (!spriList || spriList.length === 0) {
    return (
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Tag color="error">{t('emr.docs.spriNotFound', 'SPRI tidak ditemukan')}</Tag>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box>
      {spriList.map((spri, index) => (
        <Card sx={{ mb: 2 }} key={`encounter-card-${index}`}>
          <CardContent>
            <SPRIRenderer resource={spri} everything={resources} />
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
