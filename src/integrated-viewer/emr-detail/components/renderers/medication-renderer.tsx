import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';

import { Tag, softSx } from '~/ui';
import { prettyDate } from '~/integrated-viewer/utils';
import { useLabels } from '~/provider/ice-kit-provider';
import { lookupRefResource } from '~/integrated-viewer/utils/fhir-helpers';

import { ResourceActionsMenu } from './resource-actions-menu';
import { QuestionnaireResponseDialog } from '../questionnaire-response-dialog';

type MedicationRendererProps = {
  resource: any;
  everything?: any[];
};

/** Label from Medication.code.coding (display + code), e.g. "Name (93000374)". */
function formatMedicationCodingLabel(medicationResource: {
  code?: { coding?: Array<{ display?: string; code?: string }>; text?: string };
}): string | null {
  const coding = medicationResource.code?.coding?.[0];
  const display = coding?.display?.trim();
  const code = coding?.code?.trim();
  const text = medicationResource.code?.text?.trim();
  if (display && code) {
    return `${code} ${display}`;
  }
  if (display) {
    return display;
  }
  if (text) {
    return text;
  }
  if (code) {
    return code;
  }
  return null;
}

/**
 * MedicationRequest may reference a contained Medication via "#localId".
 * Resolve it from resource.contained and prefer code.coding display + code for the title.
 */
function resolveMedicationFromContainedReference(resource: any): string | null {
  const ref = resource.medicationReference?.reference;
  if (typeof ref !== 'string' || !ref.startsWith('#')) {
    return null;
  }
  const localId = ref.slice(1);
  if (!localId || !Array.isArray(resource.contained)) {
    return null;
  }
  const containedMed = resource.contained.find(
    (c: any) => c?.resourceType === 'Medication' && c?.id === localId
  );
  if (!containedMed) {
    return null;
  }
  return formatMedicationCodingLabel(containedMed);
}

export function MedicationRenderer({ resource, everything = [] }: MedicationRendererProps) {
  const t = useLabels();
  const [selectedQr, setSelectedQr] = useState<any | null>(null);

  // Handle both MedicationRequest and MedicationStatement

  let medication =
    resolveMedicationFromContainedReference(resource) ||
    resource.medicationCodeableConcept?.coding?.[0]?.display ||
    resource.medicationCodeableConcept?.text ||
    resource.medicationReference?.display;

  // If medicationReference contains a direct reference (e.g., "Medication/xxx"), enrich it
  if (!medication && resource.medicationReference?.reference) {
    const ref = resource.medicationReference.reference;
    // Check if it's a direct Medication reference
    if (typeof ref === 'string' && ref.startsWith('Medication/')) {
      const medicationResource = lookupRefResource(ref, everything);
      if (medicationResource && medicationResource.resourceType === 'Medication') {
        medication =
          formatMedicationCodingLabel(medicationResource) ||
          medicationResource.code?.coding?.[0]?.display ||
          medicationResource.code?.text ||
          null;
      }
    }
  }

  // Fallback to 'Unknown' if still no medication name found
  if (!medication) {
    medication = 'Unknown';
  }
  const status = resource.status;
  const date = resource.authoredOn || resource.effectivePeriod?.start || resource.effectiveDateTime;
  const dosageInstructions = Array.isArray(resource.dosageInstruction)
    ? resource.dosageInstruction.map((d: any) => d.text || '').join('; ')
    : resource.dosage?.text ||
      (resource.dosage?.dose?.value
        ? `${resource.dosage.dose.value} ${resource.dosage.dose.unit || ''}`
        : undefined);

  const related = (resource as any).__relatedMedicationResources || {};
  const questionnaires: any[] = related.questionnaires || [];
  const dispenses: any[] = related.dispenses || [];
  const administrations: any[] = related.administrations || [];

  return (
    <Box>
      <Typography variant="body2">
        <strong>{medication}</strong>
        {resource.resourceType === 'MedicationStatement' && (
          <Tag color="info" sx={{ ml: 1 }}>
            {t('emr.renderers.medication.statement')}
          </Tag>
        )}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {status} • {prettyDate(date)}
      </Typography>
      {dosageInstructions && <Typography variant="body2">{dosageInstructions}</Typography>}
      {resource.dispenseRequest?.quantity && (
        <Typography variant="caption" color="text.secondary">
          {t('emr.renderers.medication.qty', 'Qty:')} {resource.dispenseRequest.quantity.value}{' '}
          {resource.dispenseRequest.quantity.unit || ''}
        </Typography>
      )}

      {(questionnaires.length > 0 || dispenses.length > 0 || administrations.length > 0) && (
        <Box sx={{ mt: 1 }}>
          {questionnaires.length > 0 && (
            <Box sx={{ mb: 1, p: 1, borderRadius: 1, bgcolor: 'background.default' }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {t('emr.renderers.medication.prescriptionReview', 'Kajian Resep (Q0007)')}
              </Typography>
              <Stack spacing={0.5} sx={{ mt: 1 }}>
                {questionnaires.map((qr: any, idx: number) => (
                  <Box
                    key={qr.id || idx}
                    sx={{
                      borderBottom: idx < questionnaires.length - 1 ? '1px solid' : 'none',
                      borderColor: 'divider',
                      pb: 0.5,
                      mb: idx < questionnaires.length - 1 ? 0.5 : 0,
                      position: 'relative',
                      mr: -1,
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {t('emr.renderers.medication.status', 'Status:')} {qr.status || '-'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('emr.renderers.medication.authored', 'Authored:')}{' '}
                      {prettyDate(qr.authored || qr.authoredOn || qr.authoredDate)}
                    </Typography>
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                      }}
                    >
                      <ResourceActionsMenu payload={qr} />
                    </Box>
                    <Button
                      size="small"
                      variant="text"
                      color="primary"
                      sx={[
                        softSx('primary'),
                        {
                          mt: 1,
                          alignSelf: 'flex-end',
                          borderRadius: 1,
                          fontSize: '0.75rem',
                          px: 1.5,
                          py: 0.5,
                          textTransform: 'none',
                        },
                      ]}
                      onClick={() => setSelectedQr(qr)}
                    >
                      {t('emr.renderers.medication.viewReview', 'Lihat Kajian')}
                    </Button>
                  </Box>
                ))}
              </Stack>
            </Box>
          )}

          {dispenses.length > 0 && (
            <Box
              sx={{
                mb: administrations.length > 0 ? 1 : 0,
                p: 1,
                borderRadius: 1,
                bgcolor: 'background.default',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {t('emr.renderers.medication.medicationDispense', 'Medication Dispense')}
              </Typography>
              <Stack spacing={0.5} sx={{ mt: 1 }}>
                {dispenses.map((disp: any, idx: number) => {
                  // Try to get medication from codeableConcept or reference display
                  let dispMed =
                    disp.medicationCodeableConcept?.coding?.[0]?.display ||
                    disp.medicationCodeableConcept?.text ||
                    disp.medicationReference?.display;

                  // If medicationReference contains a direct reference, enrich it
                  if (!dispMed && disp.medicationReference?.reference) {
                    const ref = disp.medicationReference.reference;
                    if (typeof ref === 'string' && ref.startsWith('Medication/')) {
                      const medicationResource = lookupRefResource(ref, everything);
                      if (medicationResource && medicationResource.resourceType === 'Medication') {
                        dispMed =
                          medicationResource.code?.coding?.[0]?.display ||
                          medicationResource.code?.text ||
                          null;
                      }
                    }
                  }

                  // Fallback to parent medication or 'Unknown'
                  if (!dispMed) {
                    dispMed = medication || 'Unknown';
                  }
                  const quantity = disp.quantity?.value;
                  const when = disp.whenHandedOver || disp.whenPrepared;

                  // Chronic medication check
                  const getChronicMedLabel = (d: any) => {
                    const identifiers = Array.isArray(d.identifier) ? d.identifier : [];
                    const chronicId = identifiers.find(
                      (id: any) => id?.system === 'http://sys-ids.kemkes.go.id/claim-dispense-type'
                    );
                    if (!chronicId) return null;
                    if (chronicId.value === '7-hari-inacbg') {
                      return t(
                        'emr.renderers.medication.chronic7Days',
                        'Obat Kronis (7 Hari INACBG)'
                      );
                    }
                    if (chronicId.value === '23-hari-apotek-online') {
                      return t(
                        'emr.renderers.medication.chronic23Days',
                        'Obat Kronis (23 Hari Apotek Online)'
                      );
                    }
                    return null;
                  };
                  const chronicLabel = getChronicMedLabel(disp);

                  return (
                    <Box
                      key={disp.id || idx}
                      sx={{
                        position: 'relative',
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          flexWrap: 'wrap',
                        }}
                      >
                        {dispMed}
                        {chronicLabel && (
                          <Tag
                            color="warning"
                            variant="soft"
                            sx={{ fontSize: '0.65rem', height: 16 }}
                          >
                            {chronicLabel}
                          </Tag>
                        )}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t('emr.renderers.medication.status', 'Status:')} {disp.status || '-'} •{' '}
                        {prettyDate(when)}
                      </Typography>
                      {quantity && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block' }}
                        >
                          {t('emr.renderers.medication.qty', 'Qty:')} {quantity}{' '}
                          {disp.quantity?.unit || disp.quantity?.code || ''}
                        </Typography>
                      )}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          right: 0,
                        }}
                      >
                        <ResourceActionsMenu payload={disp} />
                      </Box>
                      {idx < dispenses.length - 1 && <Divider sx={{ my: 0.5 }} />}
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          )}

          {administrations.length > 0 && (
            <Box sx={{ p: 1, borderRadius: 1, bgcolor: 'background.default' }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {t(
                  'emr.renderers.medication.medicationAdministration',
                  'Medication Administration'
                )}
              </Typography>
              <Stack spacing={0.5} sx={{ mt: 1 }}>
                {administrations.map((admin: any, idx: number) => {
                  const adminStatus = admin.status;
                  const time =
                    admin.effectiveDateTime ||
                    admin.effectivePeriod?.start ||
                    admin.effectivePeriod?.end;
                  const dosage =
                    admin.dosage?.text ||
                    (admin.dosage?.dose
                      ? `${admin.dosage.dose.value} ${admin.dosage.dose.unit || ''}`
                      : '');
                  return (
                    <Box
                      key={admin.id || idx}
                      sx={{
                        position: 'relative',
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {t('emr.renderers.medication.status', 'Status:')} {adminStatus || '-'}
                      </Typography>
                      {time && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block' }}
                        >
                          {t('emr.renderers.medication.time', 'Waktu:')} {prettyDate(time)}
                        </Typography>
                      )}
                      {dosage && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block' }}
                        >
                          {t('emr.renderers.medication.dose', 'Dosis:')} {dosage}
                        </Typography>
                      )}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          right: 0,
                        }}
                      >
                        <ResourceActionsMenu payload={admin} />
                      </Box>
                      {idx < administrations.length - 1 && <Divider sx={{ my: 0.5 }} />}
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          )}
        </Box>
      )}
      <QuestionnaireResponseDialog
        open={Boolean(selectedQr)}
        onClose={() => setSelectedQr(null)}
        qr={selectedQr}
      />
    </Box>
  );
}
