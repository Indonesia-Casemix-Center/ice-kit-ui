import { useState, Fragment } from 'react';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Collapse from '@mui/material/Collapse';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { Tag, Icon, neutralBg } from '~/ui';
import { fDate, fDateTime } from '~/shared/format-time';
import { useLabels } from '~/provider/ice-kit-provider';

import { describeMedication } from '../../utils/resume-medications';
import { ResourceActionsMenu } from './renderers/resource-actions-menu';
import { QuestionnaireResponseDialog } from './questionnaire-response-dialog';

import type { MedicationRow } from '../../utils/resume-medications';

// ----------------------------------------------------------------------

type Field = [label: string, value: string | null | undefined];

const when = (value?: string | null) => (value ? fDateTime(value) : null);

const quantity = (q: any) =>
  q?.value != null ? `${q.value} ${q.unit || q.code || ''}`.trim() : null;

const display = (concept: any) => concept?.coding?.[0]?.display || concept?.text || null;

const actors = (resource: any) =>
  resource.performer
    ?.map((p: any) => p.actor?.display)
    .filter(Boolean)
    .join(', ') || null;

function doseText(dosage: any): string | null {
  return dosage?.text || quantity(dosage?.dose ?? dosage?.doseAndRate?.[0]?.doseQuantity);
}

function routeText(dosage: any): string | null {
  const route = display(dosage?.route);
  const site = display(dosage?.site);
  if (route && site) return `${route} (${site})`;
  return route || site;
}

function chronicLabel(dispense: any): string | null {
  const value = dispense.identifier?.find(
    (id: any) => id?.system === 'http://sys-ids.kemkes.go.id/claim-dispense-type'
  )?.value;
  if (value === '7-hari-inacbg') return 'emr.renderers.medication.chronic7Days';
  if (value === '23-hari-apotek-online') return 'emr.renderers.medication.chronic23Days';
  return null;
}

// ----------------------------------------------------------------------

const DONE_STATUSES = {
  request: ['active', 'completed'],
  dispense: ['completed'],
  administration: ['completed'],
};

function StepChip({ step, resources }: { step: keyof typeof DONE_STATUSES; resources: any[] }) {
  const t = useLabels();
  const label = t(`emr.renderers.medication.step.${step}`);
  if (!resources.length) {
    return (
      <Tag
        variant="outlined"
        startIcon={<Icon icon="solar:close-circle-bold" width={14} />}
        sx={{ borderStyle: 'dashed', color: 'text.disabled' }}
      >
        {label}
      </Tag>
    );
  }

  const statuses: string[] = resources.map((r) => r.status || 'unknown');
  const done = statuses.some((s) => DONE_STATUSES[step].includes(s));
  const running = statuses.some((s) => s === 'in-progress' || s === 'preparation');
  const [color, icon] = done
    ? (['success', 'solar:check-circle-bold'] as const)
    : running
      ? (['info', 'solar:clock-circle-bold'] as const)
      : (['warning', 'solar:danger-triangle-bold'] as const);

  return (
    <Tooltip title={statuses.join(', ')}>
      <span>
        <Tag color={color} variant="soft" startIcon={<Icon icon={icon} width={14} />}>
          {label}
        </Tag>
      </span>
    </Tooltip>
  );
}

function ResourceCard({
  title,
  resource,
  fields,
  badge,
  children,
}: {
  title: string;
  resource?: any;
  fields?: Field[];
  badge?: string | null;
  children?: React.ReactNode;
}) {
  const t = useLabels();

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 1.5,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderStyle: resource ? 'solid' : 'dashed',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>
        {resource?.status && <Tag variant="soft">{resource.status}</Tag>}
        {resource && <ResourceActionsMenu payload={resource} />}
      </Box>

      {!resource ? (
        <Typography variant="body2" color="text.secondary">
          {t('emr.renderers.medication.notInBundle').replace('{title}', title)}
        </Typography>
      ) : (
        <>
          {badge && (
            <Tag color="warning" variant="soft" sx={{ mb: 1 }}>
              {badge}
            </Tag>
          )}
          {[[t('emr.renderers.medication.resourceId'), resource.id] as Field, ...(fields ?? [])]
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <Box key={label} sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.disabled" component="div">
                  {label}
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                  {value}
                </Typography>
              </Box>
            ))}
          {children}
        </>
      )}
    </Box>
  );
}

function DetailCards({
  row,
  showAdministration,
}: {
  row: MedicationRow;
  showAdministration: boolean;
}) {
  const { request, dispenses, administrations, questionnaires } = row;
  const [selectedQr, setSelectedQr] = useState<any | null>(null);
  const t = useLabels();
  const field = (key: string) => t(`emr.renderers.medication.field.${key}`);

  return (
    <Box
      sx={{
        p: 2,
        gap: 2,
        display: 'grid',
        alignItems: 'start',
        bgcolor: neutralBg,
        gridTemplateColumns: { xs: '1fr', md: `repeat(${showAdministration ? 3 : 2}, 1fr)` },
      }}
    >
      <ResourceCard
        title="MedicationRequest"
        resource={request}
        fields={
          request && [
            [field('authoredOn'), when(request.authoredOn)],
            [field('requestedQty'), quantity(request.dispenseRequest?.quantity)],
            [field('requester'), request.requester?.display],
            [field('dosage'), doseText(request.dosageInstruction?.[0])],
          ]
        }
      >
        {questionnaires.map((qr, index) => (
          <Button
            key={qr.id ?? index}
            size="small"
            variant="outlined"
            color="inherit"
            onClick={() => setSelectedQr(qr)}
            sx={{ mr: 1 }}
          >
            {t('emr.renderers.medication.viewReview')}
          </Button>
        ))}
      </ResourceCard>

      <Box sx={{ display: 'grid', gap: 1 }}>
        {(dispenses.length ? dispenses : [undefined]).map((dispense, index) => (
          <ResourceCard
            key={dispense?.id ?? index}
            title="MedicationDispense"
            resource={dispense}
            badge={dispense && chronicLabel(dispense) ? t(chronicLabel(dispense)!) : null}
            fields={
              dispense && [
                [field('handedOver'), when(dispense.whenHandedOver || dispense.whenPrepared)],
                [field('dispensedQty'), quantity(dispense.quantity)],
                [field('dispenser'), actors(dispense)],
              ]
            }
          />
        ))}
      </Box>

      {showAdministration && (
        <Box sx={{ display: 'grid', gap: 1 }}>
          {(administrations.length ? administrations : [undefined]).map((admin, index) => (
            <ResourceCard
              key={admin?.id ?? index}
              title="MedicationAdministration"
              resource={admin}
              fields={
                admin && [
                  [
                    field('administeredAt'),
                    when(admin.effectiveDateTime || admin.effectivePeriod?.start),
                  ],
                  [field('givenDose'), doseText(admin.dosage)],
                  [field('routeSite'), routeText(admin.dosage)],
                  [field('performer'), actors(admin)],
                ]
              }
            />
          ))}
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

function MedicationTableRow({
  row,
  everything,
  showAdministration,
  flagIncomplete,
}: {
  row: MedicationRow;
  everything: any;
  showAdministration: boolean;
  flagIncomplete: boolean;
}) {
  const [open, setOpen] = useState(false);
  const t = useLabels();
  const { statement, request, source } = row;
  const { name, code, form } = describeMedication(source, everything);
  const dosage = request?.dosageInstruction?.[0] ?? source.dosageInstruction?.[0] ?? source.dosage;
  const instruction = doseText(Array.isArray(dosage) ? dosage[0] : dosage);
  const route = routeText(Array.isArray(dosage) ? dosage[0] : dosage);

  return (
    <>
      <TableRow hover selected={open}>
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="subtitle2">{name}</Typography>
            {statement && (
              <Tag color="info" variant="soft">
                {t('emr.renderers.medication.statement')}
              </Tag>
            )}
            {flagIncomplete && !row.complete && (
              <Tag color="warning">{t('emr.renderers.medication.incomplete')}</Tag>
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            {form && (
              <Typography variant="caption" color="text.secondary">
                {form}
              </Typography>
            )}
            {code && (
              <>
                <Tag>{code}</Tag>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                  KFA
                </Typography>
              </>
            )}
          </Box>
        </TableCell>

        <TableCell>
          <Typography variant="body2">{instruction || '-'}</Typography>
          {route && (
            <Typography variant="caption" color="text.secondary">
              {route}
            </Typography>
          )}
        </TableCell>

        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          {statement ? (
            <Typography variant="body2" color="text.secondary">
              {statement.status || '-'}
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <StepChip step="request" resources={request ? [request] : []} />
              <Icon icon="eva:arrow-ios-forward-fill" width={14} />
              <StepChip step="dispense" resources={row.dispenses} />
              <Icon icon="eva:arrow-ios-forward-fill" width={14} />
              {showAdministration ? (
                <StepChip step="administration" resources={row.administrations} />
              ) : (
                <Tag color="default">{t('emr.renderers.medication.notApplicable')}</Tag>
              )}
            </Box>
          )}
        </TableCell>

        <TableCell align="right">
          {statement ? (
            <ResourceActionsMenu payload={statement} />
          ) : (
            <Button
              size="small"
              color="inherit"
              variant={open ? 'contained' : 'outlined'}
              aria-expanded={open}
              aria-label={`${t('emr.renderers.medication.detail')} ${name}`}
              onClick={() => setOpen((value) => !value)}
              endIcon={
                <Icon icon={open ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'} />
              }
            >
              {t('emr.renderers.medication.detail')}
            </Button>
          )}
        </TableCell>
      </TableRow>

      {!statement && (
        <TableRow>
          <TableCell colSpan={4} sx={{ p: 0, borderBottom: open ? undefined : 'none' }}>
            <Collapse in={open} unmountOnExit>
              <DetailCards row={row} showAdministration={showAdministration} />
            </Collapse>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

export function MedicationTable({
  rows,
  everything,
  showAdministration,
  flagIncomplete = true,
}: {
  rows: MedicationRow[];
  everything: any;
  showAdministration: boolean;
  flagIncomplete?: boolean;
}) {
  const t = useLabels();
  const dates = rows.map((row) =>
    row.date ? fDate(row.date) : t('emr.renderers.medication.unknownDate')
  );
  const spansMoreThanOneDay = new Set(rows.flatMap((r) => (r.date ? fDate(r.date) : []))).size > 1;

  return (
    <TableContainer sx={{ px: 2, mt: 1 }}>
      <Table size="small" sx={{ minWidth: 720 }}>
        <TableHead>
          <TableRow>
            <TableCell>{t('emr.renderers.medication.column.name')}</TableCell>
            <TableCell>{t('emr.renderers.medication.column.usage')}</TableCell>
            <TableCell>{t('emr.renderers.medication.column.cycle')}</TableCell>
            <TableCell align="right">{t('emr.renderers.medication.column.actions')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <Fragment key={row.key}>
              {spansMoreThanOneDay && dates[index] !== dates[index - 1] && (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography variant="subtitle2" color="text.secondary">
                      {dates[index]}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              <MedicationTableRow
                row={row}
                everything={everything}
                showAdministration={showAdministration}
                flagIncomplete={flagIncomplete}
              />
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
