import {
  useMemo,
  useState,
  useEffect,
  forwardRef,
  useCallback,
  useImperativeHandle,
  type SyntheticEvent,
} from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import { alpha } from '@mui/material/styles';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Accordion, { accordionClasses } from '@mui/material/Accordion';

import { Icon, tone, softSx, ScrollArea } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';
import { ViewJsonProvider } from '~/integrated-viewer/contexts/view-json-context';

import { InvoiceCards } from './components/invoice-cards';
import { ChargeItemsSection } from './components/charge-items-section';
import {
  formatBucketAmount,
  buildVisitCostSummary,
  getEncounterCostPanelId,
  type EncounterCostModel,
  summarizeVisitComponents,
  summarizeEncounterComponents,
  getEncounterBillingStatusLabel,
  getEncounterBillingStatusChipColor,
} from './cost-detail-utils';

export type EncounterCostDetailHandle = {
  expandEncounter: (encounterIdx: number) => void;
};

type EncounterCostDetailProps = {
  encounters: any[];
  onOpenRaw: (payload: any) => void;
  /** When set, expands the matching encounter accordion (e.g. from sidebar click). */
  expandEncounterIdx?: number | null;
};

function BillingStatusChip({ status }: { status: EncounterCostModel['billingStatus'] }) {
  const label = getEncounterBillingStatusLabel(status);
  const color = getEncounterBillingStatusChipColor(status);
  if (!label || !color) return null;
  return (
    <Chip
      label={label}
      size="small"
      color={color}
      variant="filled"
      sx={[softSx(color), { fontWeight: 600, height: 24 }]}
    />
  );
}

function AmountTriplet({
  componentSummary,
  compact = false,
}: {
  componentSummary: ReturnType<typeof summarizeEncounterComponents>;
  compact?: boolean;
}) {
  const invoicedLabel = formatBucketAmount(
    componentSummary.invoiceAmount,
    componentSummary.invoiceCount,
    { withCurrencySymbol: true }
  );
  const pendingLabel = formatBucketAmount(
    componentSummary.pendingAmount,
    componentSummary.pendingCount,
    { withCurrencySymbol: true }
  );
  const totalLabel = formatBucketAmount(
    componentSummary.combinedAmount,
    componentSummary.totalCount,
    { withCurrencySymbol: true }
  );

  const t = useLabels();

  const cellSx = {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'flex-end' as const,
    minWidth: compact ? 96 : 120,
  };

  return (
    <Stack direction="row" spacing={compact ? 1.5 : 2.5} sx={{ flexShrink: 0 }}>
      <Box sx={cellSx}>
        <Typography variant="caption" color="text.secondary" noWrap>
          {t('cost.invoiced', 'Sudah masuk invoice')}
        </Typography>
        <Typography
          variant={compact ? 'body2' : 'subtitle2'}
          sx={{ fontWeight: 700, color: 'success.dark' }}
        >
          {invoicedLabel}
        </Typography>
      </Box>
      <Box sx={cellSx}>
        <Typography variant="caption" color="text.secondary" noWrap>
          {t('cost.notYet', 'Belum')}
        </Typography>
        <Typography
          variant={compact ? 'body2' : 'subtitle2'}
          sx={{ fontWeight: 700, color: 'warning.dark' }}
        >
          {pendingLabel}
        </Typography>
      </Box>
      <Box sx={cellSx}>
        <Typography variant="caption" color="text.secondary" noWrap>
          {t('cost.table.total', 'Total')}
        </Typography>
        <Typography variant={compact ? 'body2' : 'subtitle2'} sx={{ fontWeight: 700 }}>
          {totalLabel}
        </Typography>
      </Box>
    </Stack>
  );
}

export const EncounterCostDetail = forwardRef<EncounterCostDetailHandle, EncounterCostDetailProps>(
  function EncounterCostDetailComponent({ encounters, onOpenRaw, expandEncounterIdx = null }, ref) {
    const t = useLabels();
    const visitSummary = useMemo(() => buildVisitCostSummary(encounters || []), [encounters]);
    const visitComponents = useMemo(
      () => summarizeVisitComponents(visitSummary.encounterCosts),
      [visitSummary.encounterCosts]
    );
    const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

    const expandEncounter = useCallback((encounterIdx: number) => {
      const panelId = getEncounterCostPanelId(encounterIdx);
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add(panelId);
        return next;
      });
      requestAnimationFrame(() => {
        document.getElementById(panelId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }, []);

    useImperativeHandle(ref, () => ({ expandEncounter }), [expandEncounter]);

    useEffect(() => {
      if (expandEncounterIdx == null || expandEncounterIdx < 0) return;
      expandEncounter(expandEncounterIdx);
    }, [expandEncounterIdx, expandEncounter]);

    const handleAccordionChange =
      (panelId: string) => (_event: SyntheticEvent, isExpanded: boolean) => {
        setExpandedIds((prev) => {
          const next = new Set(prev);
          if (isExpanded) {
            next.add(panelId);
          } else {
            next.delete(panelId);
          }
          return next;
        });
      };

    if (!encounters || encounters.length === 0) {
      return null;
    }

    const pendingPercent =
      visitComponents.invoicedValuePercent !== undefined
        ? 100 - visitComponents.invoicedValuePercent
        : 0;

    return (
      <ViewJsonProvider value={{ onOpenRaw }}>
        <Box id="cost-section" sx={{ mt: 4 }}>
          <Box
            display="flex"
            justifyContent="center"
            sx={{
              my: 2,
              p: 2,
              backgroundColor: (theme) => alpha(tone(theme, 'primary', 'lighter'), 0.3),
            }}
          >
            <Typography variant="h4" sx={{ fontWeight: 300 }}>
              {t('cost.detailTitle', 'Rincian Biaya')}
            </Typography>
          </Box>

          <Card id="cost-summary" sx={{ mb: 2, borderRadius: 2 }}>
            <CardContent>
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 2,
                    flexWrap: 'wrap',
                  }}
                >
                  <Typography variant="h6">{t('cost.summaryTitle', 'Ringkasan Biaya')}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('cost.summarySubtitle', 'Per layanan: sudah dan belum masuk invoice')}
                  </Typography>
                </Box>

                <ScrollArea>
                  <Table size="small" sx={{ minWidth: 720 }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('cost.service', 'Layanan')}</TableCell>
                        <TableCell>{t('cost.invoiceStatus', 'Status invoice')}</TableCell>
                        <TableCell align="right">
                          {t('cost.invoiced', 'Sudah masuk invoice')}
                        </TableCell>
                        <TableCell align="right">
                          {t('cost.pending', 'Belum masuk invoice')}
                        </TableCell>
                        <TableCell align="right">{t('cost.table.total', 'Total')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {visitSummary.encounterCosts.map((encounterCost) => {
                        const componentSummary = summarizeEncounterComponents({
                          displayItems: encounterCost.displayItems,
                          uninvoicedItems: encounterCost.uninvoicedItems,
                          invoiceSubtotal: encounterCost.subtotal,
                          invoiceHasPricedItems: encounterCost.hasPricedItems,
                        });
                        return (
                          <TableRow key={`cost-summary-${encounterCost.encounterIdx}`}>
                            <TableCell>
                              <Typography
                                component="button"
                                type="button"
                                variant="body2"
                                onClick={() => expandEncounter(encounterCost.encounterIdx)}
                                sx={{
                                  border: 0,
                                  p: 0,
                                  m: 0,
                                  bgcolor: 'transparent',
                                  cursor: 'pointer',
                                  color: 'primary.main',
                                  fontWeight: 600,
                                  textAlign: 'left',
                                  textDecoration: 'underline',
                                  textUnderlineOffset: 2,
                                  '&:hover': { color: 'primary.dark' },
                                }}
                              >
                                {encounterCost.label}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <BillingStatusChip status={encounterCost.billingStatus} />
                            </TableCell>
                            <TableCell align="right">
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600, color: 'success.dark' }}
                              >
                                {formatBucketAmount(
                                  componentSummary.invoiceAmount,
                                  componentSummary.invoiceCount,
                                  { withCurrencySymbol: true }
                                )}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600, color: 'warning.dark' }}
                              >
                                {formatBucketAmount(
                                  componentSummary.pendingAmount,
                                  componentSummary.pendingCount,
                                  { withCurrencySymbol: true }
                                )}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                {formatBucketAmount(
                                  componentSummary.combinedAmount,
                                  componentSummary.totalCount,
                                  { withCurrencySymbol: true }
                                )}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      <TableRow
                        sx={{
                          '& td': {
                            fontWeight: 700,
                            borderTop: (theme) => `2px solid ${theme.palette.divider}`,
                          },
                        }}
                      >
                        <TableCell colSpan={2}>{t('cost.table.total', 'Total')}</TableCell>
                        <TableCell align="right" sx={{ color: 'success.dark' }}>
                          {formatBucketAmount(
                            visitComponents.invoiceAmount,
                            visitComponents.invoiceCount,
                            { withCurrencySymbol: true }
                          )}
                        </TableCell>
                        <TableCell align="right" sx={{ color: 'warning.dark' }}>
                          {formatBucketAmount(
                            visitComponents.pendingAmount,
                            visitComponents.pendingCount,
                            { withCurrencySymbol: true }
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {formatBucketAmount(
                            visitComponents.combinedAmount,
                            visitComponents.totalCount,
                            { withCurrencySymbol: true }
                          )}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </ScrollArea>

                {visitComponents.invoicedValuePercent !== undefined && (
                  <Box>
                    <Box
                      sx={{
                        display: 'flex',
                        height: 8,
                        borderRadius: 1,
                        overflow: 'hidden',
                        bgcolor: (theme) => alpha(theme.palette.warning.main, 0.35),
                      }}
                    >
                      <Box
                        sx={{
                          width: `${visitComponents.invoicedValuePercent}%`,
                          bgcolor: 'success.main',
                          transition: (theme) =>
                            theme.transitions.create('width', {
                              duration: theme.transitions.duration.shorter,
                            }),
                        }}
                      />
                      <Box
                        sx={{
                          width: `${pendingPercent}%`,
                          bgcolor: (theme) => alpha(theme.palette.warning.main, 0.55),
                        }}
                      />
                    </Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 0.75, display: 'block' }}
                    >
                      {visitComponents.invoicedValuePercent}% dari total biaya sudah masuk invoice
                    </Typography>
                  </Box>
                )}
              </Stack>
            </CardContent>
          </Card>

          {visitSummary.invoices.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <InvoiceCards
                invoices={visitSummary.invoices}
                encounterCosts={visitSummary.encounterCosts}
                invoicedComponentTotal={visitComponents.invoicedComponentTotal}
              />
            </Box>
          )}

          <Stack spacing={1.5}>
            {visitSummary.encounterCosts.map((encounterCost) => {
              const panelId = getEncounterCostPanelId(encounterCost.encounterIdx);
              const isExpanded = expandedIds.has(panelId);
              const componentSummary = summarizeEncounterComponents({
                displayItems: encounterCost.displayItems,
                uninvoicedItems: encounterCost.uninvoicedItems,
                invoiceSubtotal: encounterCost.subtotal,
                invoiceHasPricedItems: encounterCost.hasPricedItems,
              });

              return (
                <Accordion
                  key={panelId}
                  id={panelId}
                  disableGutters
                  expanded={isExpanded}
                  onChange={handleAccordionChange(panelId)}
                  sx={{
                    borderRadius: 2,
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                    [`&.${accordionClasses.expanded}`]: {
                      boxShadow: 'none',
                    },
                    '&:before': { display: 'none' },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<Icon icon="eva:arrow-ios-downward-fill" width={20} />}
                    sx={{
                      px: 2,
                      minHeight: 64,
                      '& .MuiAccordionSummary-content': {
                        my: 1.5,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        pr: 1,
                        flexWrap: 'wrap',
                      },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      sx={{ minWidth: 0, flex: '1 1 180px' }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }} noWrap>
                        {encounterCost.label}
                      </Typography>
                      <BillingStatusChip status={encounterCost.billingStatus} />
                    </Stack>
                    <AmountTriplet componentSummary={componentSummary} compact />
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 2, pb: 2, pt: 0 }}>
                    <ChargeItemsSection
                      displayItems={encounterCost.displayItems}
                      subtotal={encounterCost.subtotal}
                      hasPricedItems={encounterCost.hasPricedItems}
                      billingStatus={encounterCost.billingStatus}
                      assignedChargeItemCount={encounterCost.assignedChargeItemCount}
                      uninvoicedItems={encounterCost.uninvoicedItems}
                    />
                  </AccordionDetails>
                </Accordion>
              );
            })}
          </Stack>
        </Box>
      </ViewJsonProvider>
    );
  }
);
