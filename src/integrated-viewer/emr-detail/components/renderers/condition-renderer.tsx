import type { FHIRReference } from '~/shared/types/fhir';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Tag, DateTime } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import {
  getPractitionerName,
  getFriendlyCodeSystemName,
  getCodeableConceptDisplay,
} from '~/integrated-viewer/utils/fhir-helpers';

type ConditionRendererProps = {
  everything: any;
  resource: any;
};

function isChiefComplaint(resource: any): boolean {
  const categories = Array.isArray(resource?.category) ? resource.category : [];
  const categoryMatch = categories.some((category: any) => {
    const text = (category?.text || '').toLowerCase();
    if (
      text.includes('chief complaint') ||
      text.includes('keluhan utama') ||
      text === 'complaint'
    ) {
      return true;
    }

    const codings = Array.isArray(category?.coding) ? category.coding : [];
    return codings.some((coding: any) => {
      const code = (coding?.code || '').toLowerCase();
      const display = (coding?.display || '').toLowerCase();
      return (
        code === 'chief-complaint' ||
        code === 'complaint' ||
        display.includes('chief complaint') ||
        display.includes('keluhan utama') ||
        display.includes('complaint')
      );
    });
  });
  if (categoryMatch) return true;

  const tags = Array.isArray(resource?.meta?.tag) ? resource.meta.tag : [];
  return tags.some(
    (tag: any) =>
      (tag?.code || '').toLowerCase() === 'chief-complaint' ||
      (tag?.display || '').toLowerCase().includes('complaint')
  );
}

function chiefComplaintNoteText(resource: any): string {
  const notes = Array.isArray(resource?.note) ? resource.note : [];
  return notes
    .map((note: { text?: string }) => (typeof note?.text === 'string' ? note.text.trim() : ''))
    .filter(Boolean)
    .join('\n');
}

function conditionNarrative(resource: any): string {
  const codeText = typeof resource?.code?.text === 'string' ? resource.code.text.trim() : '';
  if (codeText) return codeText;
  if (!isChiefComplaint(resource)) return '-';
  return chiefComplaintNoteText(resource) || '-';
}

export function ConditionRenderer({ everything, resource }: ConditionRendererProps) {
  const t = useLabels();
  // const display = resource.code?.coding?.[0]?.display || resource.code?.text || 'Condition';
  const clinicalStatus =
    resource.clinicalStatus?.coding?.[0]?.display ||
    resource.clinicalStatus?.coding?.[0]?.code ||
    resource.clinicalStatus?.text ||
    (typeof resource.clinicalStatus === 'string' ? resource.clinicalStatus : undefined);
  const verificationStatus = resource.verificationStatus?.coding?.[0]?.display;
  const onset = resource.onsetDateTime || resource.onsetPeriod?.start;
  const severity = resource.severity?.coding?.[0]?.display || resource.severity?.text;
  const stage =
    getCodeableConceptDisplay(resource.stage?.[0]?.summary) ||
    getCodeableConceptDisplay(resource.stage?.[0]?.type);
  const text = conditionNarrative(resource);
  const asserter = resource.asserter as FHIRReference;
  const recorder = resource.recorder as FHIRReference;

  const asserterName = getPractitionerName(asserter?.reference, everything);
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
              {t('emr.renderers.condition.narrative', 'NARRATIVE')}
            </Typography>
            <Box>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                {text}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.coding', 'CODING')}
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
            gridTemplateColumns: { xs: '1fr', sm: '1fr', md: '1fr 1fr 1fr 1fr' },
            gap: 0,
          }}
        >
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.asserter', 'ASSERTER')}
            </Typography>
            <Typography variant="body2">{asserterName ? asserterName : '-'}</Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.recorder', 'RECORDER')}
            </Typography>
            <Typography variant="body2">{recorderName ? recorderName : '-'}</Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.onsetDate', 'TANGGAL ONSET')}
            </Typography>
            <Typography variant="body2">
              {onset ? <DateTime date={onset} format="DD MMM YYYY HH:mm" /> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.clinicalStatus', 'STATUS KLINIS')}
            </Typography>
            <Typography variant="body2">
              {clinicalStatus ? <Tag>{clinicalStatus}</Tag> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.verificationStatus', 'STATUS VERIFIKASI')}
            </Typography>
            <Typography variant="body2">
              {verificationStatus ? <Tag>{verificationStatus}</Tag> : '-'}
            </Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.severity', 'SEVERITY')}
            </Typography>
            <Typography variant="body2">{severity ? <Tag>{severity}</Tag> : '-'}</Typography>
          </Box>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('emr.renderers.condition.stage', 'STAGE')}
            </Typography>
            <Typography variant="body2">{stage ? <Tag>{stage}</Tag> : '-'}</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
