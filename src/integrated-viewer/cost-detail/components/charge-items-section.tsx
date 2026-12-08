import type { ReactNode } from 'react';

import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import { alpha } from '@mui/material/styles';
import Collapse from '@mui/material/Collapse';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { Icon } from '~/ui';
import { useLabels } from '~/provider/ice-kit-provider';

import ChargeItemTable, { getChargeItemCode, getChargeItemDescription } from './charge-item-table';
import {
  formatCostAmount,
  formatAwaitingInvoiceBody,
  COST_DATA_UNAVAILABLE_LABEL,
  type EncounterBillingStatus,
  summarizeEncounterComponents,
} from '../cost-detail-utils';

type ComponentFilter = 'all' | 'invoice' | 'pending';

type ChargeItemsSectionProps = {
  displayItems: any[];
  subtotal?: number;
  hasPricedItems?: boolean;
  billingStatus?: EncounterBillingStatus;
  assignedChargeItemCount?: number;
  uninvoicedItems?: any[];
};

type Translate = (key: string, fallback?: string) => string;

function matchesSearch(item: any, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  const code = String(getChargeItemCode(item)).toLowerCase();
  const description = String(getChargeItemDescription(item)).toLowerCase();
  return code.includes(q) || description.includes(q);
}

function filterHint(t: Translate, count: number, selected: boolean): string {
  return selected
    ? t('cost.filter.hintSelected', '{count} komponen · sedang ditampilkan').replace(
        '{count}',
        String(count)
      )
    : t('cost.filter.hintIdle', '{count} komponen · klik untuk menampilkan').replace(
        '{count}',
        String(count)
      );
}

type FilterCardProps = {
  label: string;
  amountLabel: string;
  hint: string;
  selected: boolean;
  tone: 'success' | 'warning' | 'neutral';
  warningIcon?: boolean;
  onClick: () => void;
};

function FilterCard({
  label,
  amountLabel,
  hint,
  selected,
  tone,
  warningIcon,
  onClick,
}: FilterCardProps) {
  const paletteKey = tone === 'neutral' ? 'grey' : tone;

  return (
    <Paper
      component="button"
      type="button"
      variant="outlined"
      onClick={onClick}
      sx={{
        flex: 1,
        minWidth: 160,
        p: 1.5,
        textAlign: 'left',
        cursor: 'pointer',
        borderRadius: 1.5,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? (tone === 'neutral' ? 'text.primary' : `${tone}.main`) : 'divider',
        bgcolor: (theme) => {
          if (tone === 'neutral') {
            return selected ? alpha(theme.palette.grey[500], 0.08) : theme.palette.background.paper;
          }
          return alpha(theme.palette[tone].main, selected ? 0.16 : 0.08);
        },
        boxShadow: 'none',
        transition: (theme) =>
          theme.transitions.create(['border-color', 'background-color'], {
            duration: theme.transitions.duration.shorter,
          }),
        '&:hover': {
          bgcolor: (theme) => {
            if (tone === 'neutral') {
              return alpha(theme.palette.grey[500], 0.12);
            }
            return alpha(theme.palette[tone].main, 0.16);
          },
        },
      }}
    >
      <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 0.5 }}>
        {warningIcon && (
          <Icon
            icon="solar:danger-triangle-bold"
            width={16}
            sx={{ color: 'warning.main', flexShrink: 0 }}
          />
        )}
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: tone === 'neutral' ? 'text.secondary' : `${paletteKey}.dark`,
          }}
        >
          {label}
        </Typography>
      </Stack>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
        {amountLabel}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
        {hint}
      </Typography>
    </Paper>
  );
}

type ComponentGroupProps = {
  tone: 'success' | 'warning';
  title: string;
  count: number;
  subtotalLabel: string;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
};

function ComponentGroup({
  tone,
  title,
  count,
  subtotalLabel,
  expanded,
  onToggle,
  children,
}: ComponentGroupProps) {
  return (
    <Box
      sx={{
        borderRadius: 1.5,
        border: (theme) => `1px solid ${alpha(theme.palette[tone].main, 0.32)}`,
        bgcolor: (theme) => alpha(theme.palette[tone].main, 0.08),
        overflow: 'hidden',
      }}
    >
      <Box
        component="button"
        type="button"
        onClick={onToggle}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          px: 1.5,
          py: 1.25,
          border: 0,
          bgcolor: 'transparent',
          cursor: 'pointer',
          textAlign: 'left',
          color: 'inherit',
          '&:hover': {
            bgcolor: (theme) => alpha(theme.palette[tone].main, 0.12),
          },
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
          <Icon
            icon={expanded ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'}
            width={18}
            sx={{ color: `${tone}.dark`, flexShrink: 0 }}
          />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: `${tone}.dark` }}>
            {title}
          </Typography>
          <Chip
            label={count}
            size="small"
            sx={{
              height: 22,
              fontWeight: 700,
              bgcolor: (theme) => alpha(theme.palette[tone].main, 0.2),
              color: `${tone}.dark`,
            }}
          />
        </Stack>
        <Typography
          variant="body2"
          sx={{ fontWeight: 600, color: `${tone}.dark`, whiteSpace: 'nowrap' }}
        >
          {subtotalLabel}
        </Typography>
      </Box>
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Box
          sx={{
            px: 0,
            bgcolor: 'background.paper',
            borderTop: (theme) => `1px solid ${alpha(theme.palette[tone].main, 0.24)}`,
            // Empty-state copy keeps inset padding; tables flush to the group edges.
            '& > .MuiTypography-root': { px: 1.5, py: 1.5 },
          }}
        >
          {children}
        </Box>
      </Collapse>
    </Box>
  );
}

export function ChargeItemsSection({
  displayItems = [],
  subtotal,
  hasPricedItems,
  billingStatus = 'none',
  assignedChargeItemCount = 0,
  uninvoicedItems = [],
}: ChargeItemsSectionProps) {
  const t = useLabels();
  const hasInvoiceItems = displayItems.length > 0;
  const hasPendingItems = uninvoicedItems.length > 0;

  const summary = useMemo(
    () =>
      summarizeEncounterComponents({
        displayItems,
        uninvoicedItems,
        invoiceSubtotal: subtotal,
        invoiceHasPricedItems: hasPricedItems,
      }),
    [displayItems, uninvoicedItems, subtotal, hasPricedItems]
  );

  const [filter, setFilter] = useState<ComponentFilter>(() => {
    if (displayItems.length > 0) return 'invoice';
    if (uninvoicedItems.length > 0) return 'pending';
    return 'all';
  });
  const [search, setSearch] = useState('');
  const [invoiceExpanded, setInvoiceExpanded] = useState(() => displayItems.length > 0);
  const [pendingExpanded, setPendingExpanded] = useState(
    () => displayItems.length === 0 && uninvoicedItems.length > 0
  );

  useEffect(() => {
    if (filter === 'all') {
      setInvoiceExpanded(hasInvoiceItems);
      setPendingExpanded(!hasInvoiceItems && hasPendingItems);
    } else if (filter === 'invoice') {
      setInvoiceExpanded(true);
    } else {
      setPendingExpanded(true);
    }
  }, [filter, hasInvoiceItems, hasPendingItems]);

  const filteredInvoiceItems = useMemo(
    () => displayItems.filter((item) => matchesSearch(item, search)),
    [displayItems, search]
  );
  const filteredPendingItems = useMemo(
    () => uninvoicedItems.filter((item) => matchesSearch(item, search)),
    [uninvoicedItems, search]
  );

  const showInvoiceGroup = filter !== 'pending' && (hasInvoiceItems || filter === 'invoice');
  const showPendingGroup = filter !== 'invoice' && (hasPendingItems || filter === 'pending');

  const visibleCount =
    (showInvoiceGroup ? filteredInvoiceItems.length : 0) +
    (showPendingGroup ? filteredPendingItems.length : 0);
  const filterTotal =
    filter === 'invoice'
      ? summary.invoiceCount
      : filter === 'pending'
        ? summary.pendingCount
        : summary.totalCount;

  if (billingStatus === 'none' && !hasInvoiceItems && !hasPendingItems) {
    return (
      <Box>
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {COST_DATA_UNAVAILABLE_LABEL}
        </Typography>
      </Box>
    );
  }

  const invoiceAmountLabel = formatCostAmount(
    summary.invoiceAmount,
    summary.invoiceAmount !== undefined,
    {
      withCurrencySymbol: true,
    }
  );
  const pendingAmountLabel = formatCostAmount(
    summary.pendingAmount,
    summary.pendingAmount !== undefined,
    {
      withCurrencySymbol: true,
    }
  );
  const combinedAmountLabel = formatCostAmount(summary.combinedAmount, summary.hasAnyPricedItems, {
    withCurrencySymbol: true,
  });

  const invoiceSubtotalLabel =
    summary.invoiceAmount !== undefined
      ? `${t('cost.subtotal', 'Subtotal')} ${formatCostAmount(summary.invoiceAmount, true, { withCurrencySymbol: true })}`
      : `${t('cost.subtotal', 'Subtotal')} ${COST_DATA_UNAVAILABLE_LABEL}`;
  const pendingSubtotalLabel =
    summary.pendingAmount !== undefined
      ? `${t('cost.subtotal', 'Subtotal')} ${formatCostAmount(summary.pendingAmount, true, { withCurrencySymbol: true })}`
      : `${t('cost.subtotal', 'Subtotal')} ${COST_DATA_UNAVAILABLE_LABEL}`;

  const searchActive = search.trim().length > 0;
  const countLabel = searchActive
    ? t('cost.showingOf', 'Menampilkan {visible} dari {total} komponen')
        .replace('{visible}', String(visibleCount))
        .replace('{total}', String(filterTotal))
    : t('cost.showing', 'Menampilkan {visible} komponen').replace(
        '{visible}',
        String(visibleCount)
      );

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <FilterCard
          label={t('cost.invoiced', 'Sudah masuk invoice')}
          amountLabel={
            hasInvoiceItems || summary.invoiceAmount !== undefined
              ? invoiceAmountLabel
              : COST_DATA_UNAVAILABLE_LABEL
          }
          hint={filterHint(t, summary.invoiceCount, filter === 'invoice')}
          selected={filter === 'invoice'}
          tone="success"
          onClick={() => setFilter('invoice')}
        />
        <FilterCard
          label={t('cost.pending', 'Belum masuk invoice')}
          amountLabel={
            hasPendingItems || summary.pendingAmount !== undefined
              ? pendingAmountLabel
              : COST_DATA_UNAVAILABLE_LABEL
          }
          hint={filterHint(t, summary.pendingCount, filter === 'pending')}
          selected={filter === 'pending'}
          tone="warning"
          warningIcon
          onClick={() => setFilter('pending')}
        />
        <FilterCard
          label={t('cost.allComponents', 'Semua komponen')}
          amountLabel={
            summary.totalCount > 0 || summary.hasAnyPricedItems
              ? combinedAmountLabel
              : COST_DATA_UNAVAILABLE_LABEL
          }
          hint={filterHint(t, summary.totalCount, filter === 'all')}
          selected={filter === 'all'}
          tone="neutral"
          onClick={() => setFilter('all')}
        />
      </Stack>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
      >
        <TextField
          size="small"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('cost.searchPlaceholder', 'Cari kode atau deskripsi')}
          sx={{ flex: 1, minWidth: 0 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Icon icon="eva:search-fill" width={18} sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
            },
          }}
        />
        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
          {countLabel}
        </Typography>
      </Stack>

      <Stack spacing={1.5}>
        {showInvoiceGroup && (
          <ComponentGroup
            tone="success"
            title={t('cost.invoiced', 'Sudah masuk invoice')}
            count={filteredInvoiceItems.length}
            subtotalLabel={invoiceSubtotalLabel}
            expanded={invoiceExpanded}
            onToggle={() => setInvoiceExpanded((prev) => !prev)}
          >
            {hasInvoiceItems ? (
              filteredInvoiceItems.length > 0 ? (
                <ChargeItemTable
                  items={filteredInvoiceItems}
                  subtotal={search ? undefined : subtotal}
                  hasPricedItems={search ? undefined : hasPricedItems}
                  showFooter
                  footerLabel="Total sudah masuk invoice"
                  footerTone="success"
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('cost.noSearchMatch', 'Tidak ada komponen yang cocok dengan pencarian')}
                </Typography>
              )
            ) : billingStatus === 'awaiting-invoice' ? (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                {formatAwaitingInvoiceBody(assignedChargeItemCount)}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                {COST_DATA_UNAVAILABLE_LABEL}
              </Typography>
            )}
          </ComponentGroup>
        )}

        {showPendingGroup && (
          <ComponentGroup
            tone="warning"
            title={t('cost.pending', 'Belum masuk invoice')}
            count={filteredPendingItems.length}
            subtotalLabel={pendingSubtotalLabel}
            expanded={pendingExpanded}
            onToggle={() => setPendingExpanded((prev) => !prev)}
          >
            {hasPendingItems ? (
              filteredPendingItems.length > 0 ? (
                <ChargeItemTable
                  items={filteredPendingItems}
                  subtotal={search ? undefined : summary.pendingAmount}
                  hasPricedItems={search ? undefined : summary.pendingAmount !== undefined}
                  showFooter
                  footerLabel="Total belum masuk invoice"
                  footerTone="warning"
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('cost.noSearchMatch', 'Tidak ada komponen yang cocok dengan pencarian')}
                </Typography>
              )
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                {COST_DATA_UNAVAILABLE_LABEL}
              </Typography>
            )}
          </ComponentGroup>
        )}
      </Stack>
    </Stack>
  );
}
