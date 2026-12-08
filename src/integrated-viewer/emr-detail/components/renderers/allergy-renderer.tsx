import type { FHIRReference } from '~/shared/types/fhir';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Tag, DateTime } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  getPractitionerName,
  getFriendlyCodeSystemName,
} from '~/integrated-viewer/utils/fhir-helpers';

type AllergyRendererProps = {
  everything: any;
  resource: any;
};

const CATEGORY_LABELS: Record<string, string> = {
  food: 'Makanan',
  medication: 'Obat',
  environment: 'Lingkungan',
  biologic: 'Biologis',
};

const CRITICALITY_COLORS: Record<string, 'success' | 'error' | 'warning'> = {
  low: 'success',
  high: 'error',
  'unable-to-assess': 'warning',
};

export function AllergyRenderer({ everything, resource }: AllergyRendererProps) {
  const t = useLabels();
  // const display = resource.code?.coding?.[0]?.display || resource.code?.text || 'Condition';
  const clinicalStatus =
    resource.clinicalStatus?.coding?.[0]?.display ||
    resource.clinicalStatus?.coding?.[0]?.code ||
    resource.clinicalStatus?.text ||
    (typeof resource.clinicalStatus === 'string' ? resource.clinicalStatus : undefined);
  const verificationStatus = resource.verificationStatus?.coding?.[0]?.display;
  const categories: string[] = Array.isArray(resource.category)
    ? resource.category.filter((c: unknown): c is string => typeof c === 'string')
    : [];
  const recordedDate = resource.recordedDate;
  const criticality =
    (typeof resource.criticality === 'string' ? resource.criticality : undefined) ||
    resource.criticality?.coding?.[0]?.display ||
    resource.criticality?.coding?.[0]?.code ||
    resource.criticality?.text;
  const criticalityCode =
    typeof resource.criticality === 'string'
      ? resource.criticality
      : resource.criticality?.coding?.[0]?.code;
  const criticalityColor = (criticalityCode && CRITICALITY_COLORS[criticalityCode]) || 'default';
  const text = resource.code?.text || '-';
  const recorder = resource.recorder as FHIRReference;

  const recorderName = getPractitionerName(recorder?.reference, everything);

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
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr' },
            gap: 0,
          }}
        >
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.narrative', 'NARRATIVE')}
            </Typography>
            <Box>
              <Typography variant="body2">{text}</Typography>
            </Box>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.coding', 'CODING')}
            </Typography>
            {resource.code?.coding && resource.code.coding.length > 0 ? (
              resource.code.coding.map((coding: any, index: number) => (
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
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: 'repeat(3, 1fr)' },
            gap: 0,
          }}
        >
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.recorder', 'RECORDER')}
            </Typography>
            <Typography variant="body2">{recorderName ? recorderName : '-'}</Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.recordDate', 'TANGGAL RECORD')}
            </Typography>
            <Typography variant="body2">
              {recordedDate ? <DateTime date={recordedDate} format="DD MMM YYYY HH:mm" /> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.clinicalStatus', 'STATUS KLINIS')}
            </Typography>
            <Typography variant="body2">
              {clinicalStatus ? <Tag>{clinicalStatus}</Tag> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.verificationStatus', 'STATUS VERIFIKASI')}
            </Typography>
            <Typography variant="body2">
              {verificationStatus ? <Tag>{verificationStatus}</Tag> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.criticality', 'CRITICALITY')}
            </Typography>
            <Typography variant="body2">
              {criticality ? <Tag color={criticalityColor}>{criticality}</Tag> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.allergy.category', 'KATEGORI')}
            </Typography>
            <Typography variant="body2" sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {categories.length > 0
                ? categories.map((c) => <Tag key={c}>{CATEGORY_LABELS[c] ?? c}</Tag>)
                : '-'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
