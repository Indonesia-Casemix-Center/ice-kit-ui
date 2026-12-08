import React, { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TableSortLabel from '@mui/material/TableSortLabel';

import { fDateTime } from '~/shared/format-time';
import { useLabels } from '~/provider/ice-kit-provider';
import { Icon, DateTime, ScrollArea, CopyableChip } from '~/ui';

import { COST_DATA_UNAVAILABLE_LABEL } from '../cost-detail-utils';
import { formatCurrency, getChargeItemUnitPrice, getChargeItemTotalPrice } from '../../utils';
import { ResourceActionsMenu } from '../../emr-detail/components/renderers/resource-actions-menu';

function parseNumber(value: any): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'number') return value;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function getChargeItemCode(item: any) {
  return (
    item?.code?.coding?.[0]?.code ||
    item?.code?.text ||
    item?.kode_tarif ||
    item?.kode ||
    item?.itemCode ||
    item?.id ||
    '-'
  );
}

function getCodeSystem(item: any): string | undefined {
  const system = item?.code?.coding?.[0]?.system;
  return typeof system === 'string' && system ? system : undefined;
}

export function getChargeItemDescription(item: any) {
  return (
    item?.code?.text ||
    item?.code?.coding?.[0]?.display ||
    item?.nama_tindakan ||
    item?.deskripsi ||
    item?.description ||
    '-'
  );
}

function getQuantity(item: any) {
  return (
    item?.quantity?.value ?? item?.quantity ?? item?.qty ?? item?.jumlah ?? item?.volume ?? '-'
  );
}

const DATE_FORMAT = 'DD MMM YYYY HH:mm';

function toTrimmedString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

/** ChargeItem.occurrencePeriod: always display start; flag when end is present and differs. */
function getOccurrence(item: any): { start?: string; end?: string; endDiffers: boolean } {
  const start = toTrimmedString(item?.occurrencePeriod?.start);
  const end = toTrimmedString(item?.occurrencePeriod?.end);
  return { start, end, endDiffers: !!end && end !== start };
}

/** Unit / total prices: Kemkes ChargeItem extensions only (no virtual fields or qty*unit fallback). */
function getUnitPrice(item: any) {
  return getChargeItemUnitPrice(item);
}

function getTotal(item: any) {
  return getChargeItemTotalPrice(item);
}

export type ChargeItemSortKey =
  'date' | 'code' | 'description' | 'quantity' | 'unitPrice' | 'total';

export type ChargeItemSortOrder = 'asc' | 'desc';

type SortValue = string | number | undefined;

function getSortValue(item: any, key: ChargeItemSortKey): SortValue {
  switch (key) {
    case 'date': {
      const start = getOccurrence(item).start;
      if (!start) return undefined;
      const time = Date.parse(start);
      return Number.isNaN(time) ? undefined : time;
    }
    case 'code':
    case 'description': {
      const text = String(
        key === 'code' ? getChargeItemCode(item) : getChargeItemDescription(item)
      ).trim();
      return text && text !== '-' ? text : undefined;
    }
    case 'quantity':
      return parseNumber(getQuantity(item));
    case 'unitPrice':
      return getUnitPrice(item);
    case 'total':
      return getTotal(item);
    default:
      return undefined;
  }
}

/** Sort a copy of `items`; empty values always go last regardless of order. */
export function sortChargeItems(
  items: any[],
  orderBy: ChargeItemSortKey,
  order: ChargeItemSortOrder
): any[] {
  const direction = order === 'asc' ? 1 : -1;

  return items
    .map((item, index) => ({ item, index, value: getSortValue(item, orderBy) }))
    .sort((a, b) => {
      if (a.value === undefined && b.value === undefined) return a.index - b.index;
      if (a.value === undefined) return 1;
      if (b.value === undefined) return -1;

      let result = 0;
      if (typeof a.value === 'number' && typeof b.value === 'number') {
        result = a.value - b.value;
      } else {
        result = String(a.value).localeCompare(String(b.value), 'id', { numeric: true });
      }

      return result === 0 ? a.index - b.index : result * direction;
    })
    .map(({ item }) => item);
}

export type ChargeItemTableFooterTone = 'default' | 'success' | 'warning';

type Props = {
  items: any[];
  /** Shared subtotal from cost-detail-utils; preferred over recompute. */
  subtotal?: number;
  hasPricedItems?: boolean;
  /** When false, omit the bold Total footer (e.g. uninvoiced pending rows). Default true. */
  showFooter?: boolean;
  /** Footer label text. Default `Total`. */
  footerLabel?: string;
  /** Footer text color tone for invoice / pending groups. */
  footerTone?: ChargeItemTableFooterTone;
};

const priceColumnSx = { minWidth: 128, whiteSpace: 'nowrap' as const };

/** Keep up to 2 decimal places on ChargeItem money values (id-ID: 1.500,5). */
const chargeItemAmountDigits = { maximumFractionDigits: 2 } as const;

const footerToneColor: Record<ChargeItemTableFooterTone, string> = {
  default: 'text.primary',
  success: 'success.dark',
  warning: 'warning.dark',
};

const visuallyHiddenSx = {
  border: 0,
  padding: 0,
  width: '1px',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  clip: 'rect(0 0 0 0)',
} as const;

type SortableHeadCellProps = {
  sortKey: ChargeItemSortKey;
  orderBy: ChargeItemSortKey;
  order: ChargeItemSortOrder;
  onSort: (key: ChargeItemSortKey) => void;
  label: string;
  align?: 'left' | 'right';
  sx?: object;
};

function SortableHeadCell({
  sortKey,
  orderBy,
  order,
  onSort,
  label,
  align = 'left',
  sx,
}: SortableHeadCellProps) {
  const active = orderBy === sortKey;

  return (
    <TableCell align={align} sortDirection={active ? order : false} sx={sx}>
      <TableSortLabel
        hideSortIcon
        active={active}
        direction={active ? order : 'asc'}
        onClick={() => onSort(sortKey)}
      >
        {label}
        {active ? (
          <Box component="span" sx={visuallyHiddenSx}>
            {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
          </Box>
        ) : null}
      </TableSortLabel>
    </TableCell>
  );
}

const ChargeItemTable: React.FC<Props> = ({
  items = [],
  subtotal,
  hasPricedItems,
  showFooter = true,
  footerLabel,
  footerTone = 'default',
}) => {
  const t = useLabels();
  const [orderBy, setOrderBy] = useState<ChargeItemSortKey>('date');
  const [order, setOrder] = useState<ChargeItemSortOrder>('asc');

  const sortedItems = useMemo(
    () => sortChargeItems(items, orderBy, order),
    [items, orderBy, order]
  );

  const handleSort = (key: ChargeItemSortKey) => {
    if (key === orderBy) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setOrderBy(key);
    setOrder('asc');
  };

  return (
    <ScrollArea>
      <Table size="small" sx={{ minWidth: 980 }}>
        <TableHead>
          <TableRow>
            <SortableHeadCell
              sortKey="date"
              label={t('cost.table.date', 'Tanggal')}
              orderBy={orderBy}
              order={order}
              onSort={handleSort}
              sx={{ whiteSpace: 'nowrap' }}
            />
            <SortableHeadCell
              sortKey="code"
              label={t('cost.table.code', 'Kode')}
              orderBy={orderBy}
              order={order}
              onSort={handleSort}
            />
            <SortableHeadCell
              sortKey="description"
              label={t('cost.table.description', 'Deskripsi')}
              orderBy={orderBy}
              order={order}
              onSort={handleSort}
            />
            <SortableHeadCell
              sortKey="quantity"
              label={t('cost.table.qty', 'Qty')}
              orderBy={orderBy}
              order={order}
              onSort={handleSort}
            />
            <SortableHeadCell
              sortKey="unitPrice"
              label={t('cost.table.unitPrice', 'Harga Satuan (Rp)')}
              align="right"
              orderBy={orderBy}
              order={order}
              onSort={handleSort}
              sx={priceColumnSx}
            />
            <SortableHeadCell
              sortKey="total"
              label={t('cost.table.totalPrice', 'Total (Rp)')}
              align="right"
              orderBy={orderBy}
              order={order}
              onSort={handleSort}
              sx={priceColumnSx}
            />
            <TableCell align="right">{t('cost.table.action', 'Aksi')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {(() => {
            let computedTotal = 0;
            let computedHasPriced = false;
            const rows = sortedItems.map((it: any) => {
              const id = it.id || getChargeItemCode(it) || JSON.stringify(it).slice(0, 8);
              const quantity = parseNumber(getQuantity(it));
              const unitPrice = getUnitPrice(it);
              const total = getTotal(it);
              if (typeof total === 'number') {
                computedHasPriced = true;
                computedTotal += total;
              }
              const occurrence = getOccurrence(it);
              return (
                <TableRow key={id} hover>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {occurrence.start && fDateTime(occurrence.start) !== 'Invalid date' ? (
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <DateTime date={occurrence.start} format={DATE_FORMAT} />
                        {occurrence.endDiffers && (
                          <Tooltip
                            arrow
                            title={`${fDateTime(occurrence.start, DATE_FORMAT)} – ${fDateTime(occurrence.end, DATE_FORMAT)}`}
                          >
                            <Icon
                              width={16}
                              icon="eva:info-outline"
                              sx={{ color: 'warning.main', cursor: 'help' }}
                            />
                          </Tooltip>
                        )}
                      </Stack>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <CopyableChip value={getChargeItemCode(it)} system={getCodeSystem(it)} />
                  </TableCell>
                  <TableCell>{getChargeItemDescription(it)}</TableCell>
                  <TableCell>
                    {quantity === undefined
                      ? '-'
                      : quantity.toLocaleString('id-ID', chargeItemAmountDigits)}
                  </TableCell>
                  <TableCell align="right" sx={priceColumnSx}>
                    {formatCurrency(unitPrice, {
                      withCurrencySymbol: false,
                      ...chargeItemAmountDigits,
                    })}
                  </TableCell>
                  <TableCell align="right" sx={priceColumnSx}>
                    {formatCurrency(total, {
                      withCurrencySymbol: false,
                      ...chargeItemAmountDigits,
                    })}
                  </TableCell>
                  <TableCell align="right">
                    <ResourceActionsMenu payload={it} />
                  </TableCell>
                </TableRow>
              );
            });

            if (showFooter && items.length > 0) {
              const effectiveHasPriced =
                typeof hasPricedItems === 'boolean' ? hasPricedItems : computedHasPriced;
              const effectiveSubtotal =
                typeof subtotal === 'number'
                  ? subtotal
                  : computedHasPriced
                    ? computedTotal
                    : undefined;
              const toneColor = footerToneColor[footerTone];

              rows.push(
                <TableRow
                  key="grand-total"
                  sx={{
                    '& td': {
                      fontWeight: 'bold',
                      borderTop: '2px solid rgba(224, 224, 224, 1)',
                      color: toneColor,
                    },
                  }}
                >
                  <TableCell colSpan={3}>{footerLabel}</TableCell>
                  <TableCell />
                  <TableCell align="right" />
                  <TableCell align="right" sx={priceColumnSx}>
                    {effectiveHasPriced && effectiveSubtotal !== undefined
                      ? formatCurrency(effectiveSubtotal, { withCurrencySymbol: true })
                      : COST_DATA_UNAVAILABLE_LABEL}
                  </TableCell>
                  <TableCell />
                </TableRow>
              );
            }

            return rows;
          })()}
        </TableBody>
      </Table>
    </ScrollArea>
  );
};

export default ChargeItemTable;
