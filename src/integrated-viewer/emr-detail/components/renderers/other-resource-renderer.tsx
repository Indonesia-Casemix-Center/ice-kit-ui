import { useState } from 'react';

import { Box, Button } from '@mui/material';
import Typography from '@mui/material/Typography';

import { softSx } from '~/ui';
import { prettyDate } from '~/integrated-viewer/utils';
import { useLabels } from '~/provider/ice-kit-provider';
import { entriesFrom } from '~/integrated-viewer/utils/fhir-helpers';

import { QuestionnaireResponseDialog } from '../questionnaire-response-dialog';

type OtherResourceRendererProps = {
  resource: any;
  everything?: any[] | any;
};

export function OtherResourceRenderer({ resource, everything = [] }: OtherResourceRendererProps) {
  const t = useLabels();
  // Normalize everything to a flat array — it may be a FHIR bundle object
  const normalizedEverything = Array.isArray(everything) ? everything : entriesFrom(everything);
  const [dialogOpen, setDialogOpen] = useState(false);
  const resourceType = resource.resourceType;

  // Handle NutritionOrder
  if (resourceType === 'NutritionOrder') {
    const display =
      resource.oralDiet?.type?.[0]?.coding?.[0]?.display ||
      resource.oralDiet?.type?.[0]?.text ||
      'Nutrition Order';
    const status = resource.status;
    const dateTime = resource.dateTime;

    return (
      <Box>
        <Typography variant="body2">
          <strong>{display}</strong>
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {status} • {prettyDate(dateTime)}
        </Typography>
      </Box>
    );
  }

  // Handle Communication
  if (resourceType === 'Communication') {
    const display =
      resource.payload?.[0]?.contentString ||
      resource.payload?.[0]?.contentReference?.display ||
      'Communication';
    const status = resource.status;
    const sent = resource.sent;

    return (
      <Box>
        <Typography variant="body2">
          <strong>{display}</strong>
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {status} • {prettyDate(sent)}
        </Typography>
      </Box>
    );
  }

  // Handle Appointment
  if (resourceType === 'Appointment') {
    const description = resource.description || 'Appointment';
    const status = resource.status;
    const start = resource.start;

    return (
      <Box>
        <Typography variant="body2">
          <strong>{description}</strong>
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {status} • {prettyDate(start)}
        </Typography>
      </Box>
    );
  }

  // Handle CarePlan
  if (resourceType === 'CarePlan') {
    const title =
      resource.title || t('emr.renderers.other.carePlanTitle', 'Rencana Rawat / Care Plan');
    const description =
      typeof resource.description === 'object' ? resource.description?.text : resource.description;
    const status = resource.status;
    const created = resource.created;
    const author = resource.author?.display || resource.author?.reference;

    // Resolve referenced goals
    const resolvedGoals = (resource.goal || [])
      .map((gRef: any) => {
        const refStr = gRef.reference || '';
        const goalId = refStr.split('/').pop();
        return normalizedEverything.find((r: any) => r.resourceType === 'Goal' && r.id === goalId);
      })
      .filter(Boolean);

    return (
      <Box>
        <Typography variant="body2">
          <strong>{title}</strong>
        </Typography>
        {description && (
          <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
            {description}
          </Typography>
        )}
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
          {t('emr.renderers.other.status', 'Status:')} {status} •{' '}
          {t('emr.renderers.other.created', 'Dibuat:')} {prettyDate(created)}{' '}
          {author ? `• ${t('emr.renderers.other.by', 'Oleh:')} ${author}` : ''}
        </Typography>

        {resolvedGoals.length > 0 && (
          <Box sx={{ mt: 1, pl: 1.5, borderLeft: '2px dashed', borderColor: 'primary.light' }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}
            >
              {t('emr.renderers.other.careGoals', 'Tujuan Perawatan (Goal)')}
            </Typography>
            {resolvedGoals.map((goal: any, idx: number) => {
              const goalDesc =
                typeof goal.description === 'object' ? goal.description?.text : goal.description;
              const goalStatus = goal.lifecycleStatus || goal.status;
              const achievement =
                goal.achievementStatus?.coding?.[0]?.display || goal.achievementStatus?.text;
              const target = goal.target?.[0];
              const targetMeasure = target?.measure?.coding?.[0]?.display || target?.measure?.text;
              const targetDetail =
                target?.detailCodeableConcept?.coding?.[0]?.display ||
                target?.detailCodeableConcept?.text;

              return (
                <Box key={goal.id || idx} sx={{ mb: idx < resolvedGoals.length - 1 ? 1 : 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.825rem' }}>
                    {goalDesc || 'Goal'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    {t('emr.renderers.other.status', 'Status:')} {goalStatus}{' '}
                    {achievement ? `(${achievement})` : ''}
                  </Typography>
                  {targetMeasure && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {t('emr.renderers.other.target', 'Target:')} {targetMeasure}{' '}
                      {targetDetail ? `-> ${targetDetail}` : ''}{' '}
                      {target?.dueDate
                        ? `(${t('emr.renderers.other.dueDate', 'Jatuh Tempo:')} ${target.dueDate})`
                        : ''}
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    );
  }

  // Handle Goal
  if (resourceType === 'Goal') {
    const goalDesc =
      typeof resource.description === 'object' ? resource.description?.text : resource.description;
    const goalStatus = resource.lifecycleStatus || resource.status;
    const achievement =
      resource.achievementStatus?.coding?.[0]?.display || resource.achievementStatus?.text;
    const target = resource.target?.[0];
    const targetMeasure = target?.measure?.coding?.[0]?.display || target?.measure?.text;
    const targetDetail =
      target?.detailCodeableConcept?.coding?.[0]?.display || target?.detailCodeableConcept?.text;

    return (
      <Box>
        <Typography variant="body2">
          <strong>{t('emr.renderers.other.careGoals', 'Tujuan Perawatan (Goal)')}</strong>
        </Typography>
        {goalDesc && (
          <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
            {goalDesc}
          </Typography>
        )}
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
          {t('emr.renderers.other.status', 'Status:')} {goalStatus}{' '}
          {achievement ? `(${achievement})` : ''}
        </Typography>
        {targetMeasure && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            {t('emr.renderers.other.target', 'Target:')} {targetMeasure}{' '}
            {targetDetail ? `-> ${targetDetail}` : ''}{' '}
            {target?.dueDate
              ? `(${t('emr.renderers.other.dueDate', 'Jatuh Tempo:')} ${target.dueDate})`
              : ''}
          </Typography>
        )}
      </Box>
    );
  }

  // Handle QuestionnaireResponse
  if (resourceType === 'QuestionnaireResponse') {
    const display = resource.questionnaire || 'Questionnaire Response';
    const status = resource.status;
    const authored = resource.authored;

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="body2">
          <strong>{display}</strong>
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {status} • {prettyDate(authored)}
        </Typography>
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
          onClick={() => setDialogOpen(true)}
        >
          {t('emr.renderers.other.viewResponses', 'Lihat Isian')}
        </Button>
        <QuestionnaireResponseDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          qr={resource}
        />
      </Box>
    );
  }

  // Handle DeviceRequest
  if (resourceType === 'DeviceRequest') {
    const display =
      resource.codeReference?.display ||
      resource.codeCodeableConcept?.coding?.[0]?.display ||
      'Device Request';
    const status = resource.status;
    const date = resource.authoredOn;
    const requester = resource.requester?.display;
    const reason = resource.reasonCode?.[0]?.text || resource.reasonCode?.[0]?.coding?.[0]?.display;

    return (
      <Box sx={{ p: 0.5 }}>
        <Typography variant="body2">
          <strong>
            {t('emr.renderers.other.deviceOrder', 'Order Alkes:')} {display}
          </strong>
        </Typography>
        {requester && (
          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
            {t('emr.renderers.other.requestedBy', 'Diminta oleh:')} {requester}
          </Typography>
        )}
        {reason && (
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', mt: 0.5 }}>
            {t('emr.renderers.other.reason', 'Alasan:')} {reason}
          </Typography>
        )}
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
          {t('emr.renderers.other.status', 'Status:')} {status} •{' '}
          {t('emr.renderers.other.time', 'Waktu:')} {prettyDate(date)}
        </Typography>
      </Box>
    );
  }

  // Handle DeviceUseStatement
  if (resourceType === 'DeviceUseStatement') {
    const display = resource.device?.display || 'Device Use';
    const status = resource.status;
    const start = resource.timingPeriod?.start;
    const end = resource.timingPeriod?.end;
    const dateStr =
      start && end ? `${prettyDate(start)} - ${prettyDate(end)}` : prettyDate(resource.recordedOn);
    const reason = resource.reasonCode?.[0]?.text || resource.reasonCode?.[0]?.coding?.[0]?.display;
    const note = resource.note?.[0]?.text;

    return (
      <Box sx={{ p: 0.5 }}>
        <Typography variant="body2">
          <strong>
            {t('emr.renderers.other.deviceUsage', 'Penggunaan Alkes:')} {display}
          </strong>
        </Typography>
        {note && (
          <Typography
            variant="caption"
            sx={{ display: 'block', fontStyle: 'italic', color: 'text.secondary' }}
          >
            {t('emr.renderers.other.note', 'Catatan:')} {note}
          </Typography>
        )}
        {reason && (
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', mt: 0.5 }}>
            {t('emr.renderers.other.reason', 'Alasan:')} {reason}
          </Typography>
        )}
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
          {t('emr.renderers.other.status', 'Status:')} {status} •{' '}
          {t('emr.renderers.other.time', 'Waktu:')} {dateStr}
        </Typography>
      </Box>
    );
  }

  // Handle SupplyRequest
  if (resourceType === 'SupplyRequest') {
    const display =
      resource.itemReference?.display ||
      resource.itemCodeableConcept?.coding?.[0]?.display ||
      'Supply Request';
    const status = resource.status;
    const qty = resource.quantity?.value
      ? `${resource.quantity.value} ${resource.quantity.unit || 'unit'}`
      : '';
    const requester = resource.requester?.display;
    const reason = resource.reasonCode?.[0]?.text;
    const date = resource.authoredOn;

    return (
      <Box sx={{ p: 0.5 }}>
        <Typography variant="body2">
          <strong>
            {t('emr.renderers.other.deviceRequest', 'Permintaan Alkes:')} {display}{' '}
            {qty && `(${t('emr.renderers.other.quantity', 'Jumlah:')} ${qty})`}
          </strong>
        </Typography>
        {requester && (
          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
            {t('emr.renderers.other.requestedBy', 'Diminta oleh:')} {requester}
          </Typography>
        )}
        {reason && (
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', mt: 0.5 }}>
            {t('emr.renderers.other.reason', 'Alasan:')} {reason}
          </Typography>
        )}
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
          {t('emr.renderers.other.status', 'Status:')} {status} •{' '}
          {t('emr.renderers.other.time', 'Waktu:')} {prettyDate(date)}
        </Typography>
      </Box>
    );
  }

  // Handle SupplyDelivery
  if (resourceType === 'SupplyDelivery') {
    const display =
      resource.suppliedItem?.itemReference?.display ||
      resource.suppliedItem?.itemCodeableConcept?.coding?.[0]?.display ||
      'Supply Delivery';
    const status = resource.status;
    const qty = resource.suppliedItem?.quantity?.value
      ? `${resource.suppliedItem.quantity.value} ${resource.suppliedItem.quantity.unit || 'unit'}`
      : '';
    const supplier = resource.supplier?.display;
    const date = resource.occurrenceDateTime;
    const receiver = resource.receiver?.[0]?.display;

    return (
      <Box sx={{ p: 0.5 }}>
        <Typography variant="body2">
          <strong>
            {t('emr.renderers.other.deviceDelivery', 'Penyerahan Alkes:')} {display}{' '}
            {qty && `(${t('emr.renderers.other.quantity', 'Jumlah:')} ${qty})`}
          </strong>
        </Typography>
        {supplier && (
          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
            {t('emr.renderers.other.supplier', 'Supplier:')} {supplier}{' '}
            {receiver && `• ${t('emr.renderers.other.receiver', 'Penerima:')} ${receiver}`}
          </Typography>
        )}
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
          {t('emr.renderers.other.status', 'Status:')} {status} •{' '}
          {t('emr.renderers.other.time', 'Waktu:')} {prettyDate(date)}
        </Typography>
      </Box>
    );
  }

  // Handle Device
  if (resourceType === 'Device') {
    const display =
      resource.deviceName?.[0]?.name ||
      resource.type?.coding?.[0]?.display ||
      resource.id ||
      'Device';
    const status = resource.status;

    return (
      <Box sx={{ p: 0.5 }}>
        <Typography variant="body2">
          <strong>
            {t('emr.renderers.other.device', 'Alkes:')} {display}
          </strong>
        </Typography>
        <Typography variant="caption" color="text.disabled">
          {t('emr.renderers.other.status', 'Status:')} {status}
        </Typography>
      </Box>
    );
  }

  // Default fallback for unknown resource types
  return (
    <Box>
      <Typography variant="body2">
        <strong>{resourceType}</strong>
      </Typography>
    </Box>
  );
}
