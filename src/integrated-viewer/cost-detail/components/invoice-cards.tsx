import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { softSx } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { useViewJsonContext } from '~/integrated-viewer/contexts/view-json-context';

import { prettyDate, formatCurrency } from '../../utils';
import {
  formatCostAmount,
  getInvoiceStatusLabel,
  type EncounterCostModel,
  getInvoiceDocumentAmount,
  sumInvoiceDocumentAmounts,
  getInvoiceCoveredServiceLabels,
} from '../cost-detail-utils';

type InvoiceCardsProps = {
  invoices?: any[];
  encounterCosts?: EncounterCostModel[];
  /** Sum of priced invoice-line component amounts (for discrepancy note). */
  invoicedComponentTotal?: number;
};

function invoiceStatusColor(status: string): 'success' | 'warning' | 'default' | 'error' | 'info' {
  const key = status.toLowerCase();
  if (key === 'issued' || key === 'balanced') return 'success';
  if (key === 'draft') return 'warning';
  if (key === 'cancelled' || key === 'canceled') return 'error';
  return 'default';
}

export function InvoiceCards({
  invoices = [],
  encounterCosts = [],
  invoicedComponentTotal,
}: InvoiceCardsProps) {
  const t = useLabels();
  const ctx = useViewJsonContext();
  const invoiceList = Array.isArray(invoices) ? invoices : [];
  const handleOpenInvoice = ctx?.onOpenRaw;

  if (invoiceList.length === 0) {
    return null;
  }

  const documentTotal = sumInvoiceDocumentAmounts(invoiceList);
  const showDiscrepancy =
    documentTotal !== undefined &&
    invoicedComponentTotal !== undefined &&
    documentTotal !== invoicedComponentTotal;

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 2,
          flexWrap: 'wrap',
          mb: 1.5,
        }}
      >
        <Typography variant="h6">Dokumen invoice ({invoiceList.length})</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
          Total dokumen{' '}
          {documentTotal !== undefined
            ? formatCurrency(documentTotal, { withCurrencySymbol: true })
            : '—'}
        </Typography>
      </Box>

      <Stack
        direction="row"
        spacing={2}
        sx={{
          overflowX: 'auto',
          pb: 1,
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-thumb': { borderRadius: 3, bgcolor: 'grey.300' },
        }}
      >
        {invoiceList.map((invoice: any, idx: number) => {
          const amount = getInvoiceDocumentAmount(invoice);
          const identifier =
            invoice.identifier?.[0]?.value ||
            invoice.identifier?.value ||
            invoice.id ||
            `invoice-${idx}`;
          const period = invoice.date || invoice.creation || invoice.issued;
          const status = typeof invoice.status === 'string' ? invoice.status : '';
          const statusLabel = getInvoiceStatusLabel(status || undefined);
          const coveredLabels = getInvoiceCoveredServiceLabels(invoice, encounterCosts);

          return (
            <Paper
              key={invoice.id || identifier}
              variant="outlined"
              sx={{
                p: 2,
                minWidth: 280,
                maxWidth: 360,
                flexShrink: 0,
                borderRadius: 1.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {amount !== undefined
                    ? formatCurrency(amount, { withCurrencySymbol: true })
                    : t('cost.invoiceTitle', 'Invoice')}
                </Typography>
                <Chip
                  label={statusLabel}
                  size="small"
                  color={invoiceStatusColor(status)}
                  variant="filled"
                  sx={[softSx(invoiceStatusColor(status)), { fontWeight: 600 }]}
                />
              </Stack>

              <Divider />

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr',
                  gap: 0.5,
                  columnGap: 1.5,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {t('cost.invoice.date', 'Tanggal')}
                </Typography>
                <Typography variant="caption">{prettyDate(period)}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('cost.invoice.number', 'No. Invoice')}
                </Typography>
                <Typography variant="caption" sx={{ wordBreak: 'break-all' }}>
                  {identifier}
                </Typography>
                {coveredLabels.length > 0 && (
                  <>
                    <Typography variant="caption" color="text.secondary">
                      {t('cost.covers', 'Mencakup')}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'primary.secondary' }}>
                      {coveredLabels.join(', ')}
                    </Typography>
                  </>
                )}
              </Box>

              <Button
                size="small"
                variant="outlined"
                sx={{ mt: 0.5, alignSelf: 'flex-start', textTransform: 'none' }}
                onClick={() => handleOpenInvoice?.(invoice)}
              >
                {t('cost.invoice.viewAction', 'Lihat Invoice')}
              </Button>
            </Paper>
          );
        })}
      </Stack>

      {showDiscrepancy && (
        <Paper
          variant="outlined"
          sx={{
            mt: 1.5,
            p: 1.5,
            borderRadius: 1.5,
            borderColor: (theme) => alpha(theme.palette.info.main, 0.4),
            bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Total dokumen{' '}
            <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {formatCurrency(documentTotal, { withCurrencySymbol: true })}
            </Box>
            {' · '}
            total komponen sudah masuk invoice{' '}
            <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {formatCostAmount(invoicedComponentTotal, true, { withCurrencySymbol: true })}
            </Box>
            . Invoice dapat mencakup biaya di luar komponen di bawah.
          </Typography>
        </Paper>
      )}
    </Box>
  );
}
