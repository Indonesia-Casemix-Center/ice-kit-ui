import { formatCurrency, isEnteredInError, getChargeItemTotalPrice } from '../utils/fhir-helpers';
import {
  buildEncounterGroupLabel,
  getEncounterResourceFromBundle,
} from '../utils/encounter-group-label';

export const COST_DATA_UNAVAILABLE_LABEL = 'Data biaya belum tersedia';
export const COST_AWAITING_INVOICE_LABEL = 'Invoice belum dikirim';

export type EncounterBillingStatus = 'none' | 'awaiting-invoice' | 'partial' | 'invoiced';

export function getEncounterCostPanelId(encounterIdx: number): string {
  return `enc-charge-items-${encounterIdx}`;
}

export function isCostDomainActiveId(id: string | null | undefined): boolean {
  if (!id) return false;
  return id === 'cost-section' || id === 'cost-summary' || id.startsWith('enc-charge-items-');
}

export type EncounterCostModel = {
  encounterIdx: number;
  label: string;
  invoices: any[];
  /** Invoice line rows only (never unreferenced ChargeItems). */
  displayItems: any[];
  hasChargeItems: boolean;
  hasPricedItems: boolean;
  /** Present only when at least one displayed item has a valid Kemkes totalPrice. */
  subtotal: number | undefined;
  billingStatus: EncounterBillingStatus;
  assignedChargeItemCount: number;
  uninvoicedChargeItemCount: number;
  /** Assigned ChargeItems not referenced by any invoice line (for pending display). */
  uninvoicedItems: any[];
};

export type VisitCostSummary = {
  encounterCosts: EncounterCostModel[];
  /** All unique Invoice resources across encounters (encounter order, first-seen wins). */
  invoices: any[];
  hasAnyPricedItems: boolean;
  /** Present only when at least one encounter has priced items. */
  grandTotal: number | undefined;
};

/** Stable key for deduplicating Invoice resources across encounter bundles. */
export function getInvoiceDedupKey(invoice: any, fallbackIdx = 0): string {
  if (invoice?.id) return `id:${invoice.id}`;
  const identifier = invoice?.identifier?.[0]?.value || invoice?.identifier?.value || undefined;
  if (identifier) return `identifier:${identifier}`;
  return `fallback:${fallbackIdx}`;
}

/**
 * Collect invoices from encounter cost models in encounter order,
 * keeping the first occurrence when the same Invoice appears in multiple bundles.
 */
export function collectVisitInvoices(encounterCosts: EncounterCostModel[]): any[] {
  const seen = new Set<string>();
  const invoices: any[] = [];

  (encounterCosts || []).forEach((encounterCost) => {
    (encounterCost.invoices || []).forEach((invoice, idx) => {
      const key = getInvoiceDedupKey(invoice, idx);
      if (seen.has(key)) return;
      seen.add(key);
      invoices.push(invoice);
    });
  });

  return invoices;
}

export function unwrapBundleEntries(bundle: unknown): any[] {
  const bundleObj = bundle as { entry?: unknown[] } | null | undefined;
  const bundleEntries = Array.isArray(bundleObj?.entry) ? bundleObj.entry : [];
  return bundleEntries.map((entry) => {
    const e = entry as { resource?: unknown };
    return e.resource ?? entry;
  });
}

/** Compatible with the previous EmrDetail ChargeItem filter. */
export function extractChargeItems(entries: any[]): any[] {
  return entries.filter(
    (resource: any) =>
      !isEnteredInError(resource) &&
      (resource?.resourceType === 'ChargeItem' ||
        (resource?.resourceType === undefined && resource?.code?.coding))
  );
}

export function extractInvoices(entries: any[]): any[] {
  return entries.filter(
    (resource: any) => resource?.resourceType === 'Invoice' && !isEnteredInError(resource)
  );
}

/**
 * Extract a resource id from a FHIR reference for a given resource type.
 * Supports absolute URLs and history suffixes (`Type/id/_history/vid`).
 */
export function getReferenceResourceId(ref: unknown, resourceType: string): string | undefined {
  const reference =
    typeof ref === 'string' ? ref : (ref as { reference?: string } | null | undefined)?.reference;
  if (!reference || typeof reference !== 'string' || !resourceType) return undefined;

  const sanitized = reference.replace(/^https?:\/\//i, '');
  const parts = sanitized.split('/').filter(Boolean);
  const typeIdx = parts.findIndex((part) => part === resourceType);
  if (typeIdx < 0 || typeIdx + 1 >= parts.length) return undefined;

  const idPart = parts[typeIdx + 1];
  if (!idPart || idPart === '_history') return undefined;
  return idPart.split('?')[0] || undefined;
}

/** Encounter id from ChargeItem.context.reference (`Encounter/{id}` only). */
export function getChargeItemContextEncounterId(chargeItem: any): string | undefined {
  return getReferenceResourceId(chargeItem?.context?.reference ?? chargeItem?.context, 'Encounter');
}

function buildInvoiceLineDisplayItem(lineItem: any, targetChargeItem: any | null): any {
  const quantity =
    targetChargeItem?.quantity?.value ??
    targetChargeItem?.quantity ??
    targetChargeItem?.qty ??
    targetChargeItem?.jumlah ??
    targetChargeItem?.volume ??
    1;

  const priceComp = lineItem.priceComponent?.[0];
  const coding = priceComp?.code?.coding?.[0];
  const code = coding?.code;
  const display = coding?.display;

  return {
    id:
      targetChargeItem?.id ||
      lineItem.chargeItemReference?.reference ||
      `line-${lineItem.sequence}`,
    ...targetChargeItem,
    quantity,
    code: {
      coding: [
        {
          code: code || targetChargeItem?.code?.coding?.[0]?.code,
          display: display || targetChargeItem?.code?.coding?.[0]?.display,
          system: coding?.system || targetChargeItem?.code?.coding?.[0]?.system,
        },
      ],
      text: display || targetChargeItem?.code?.text,
    },
    _invoiceLineItem: lineItem,
  };
}

/**
 * Build the display row list using Invoice.lineItem order when invoices exist,
 * resolving chargeItemReference against ChargeItem resources. Prices remain on
 * the ChargeItem (Kemkes extensions) — Invoice.priceComponent is not used.
 */
export function buildDisplayChargeItems(chargeItems: any[], invoices: any[] = []): any[] {
  const flatItems = Array.isArray(chargeItems) ? chargeItems : [];
  const invoiceList = Array.isArray(invoices) ? invoices : [];

  if (invoiceList.length === 0) {
    return flatItems;
  }

  const invoiceItems: any[] = [];
  invoiceList.forEach((invoice) => {
    const lineItems = [...(invoice.lineItem || [])].sort((a: any, b: any) => {
      const seqA = a.sequence ?? 0;
      const seqB = b.sequence ?? 0;
      return seqA - seqB;
    });

    lineItems.forEach((lineItem: any) => {
      const chargeItemId = getReferenceResourceId(
        lineItem.chargeItemReference?.reference,
        'ChargeItem'
      );
      const targetChargeItem = chargeItemId
        ? flatItems.find((ci: any) => ci.id === chargeItemId)
        : null;

      invoiceItems.push(buildInvoiceLineDisplayItem(lineItem, targetChargeItem ?? null));
    });
  });

  return invoiceItems;
}

export function computeDisplayItemsSubtotal(displayItems: any[]): {
  hasPricedItems: boolean;
  subtotal: number | undefined;
} {
  let subtotal = 0;
  let hasPricedItems = false;

  (displayItems || []).forEach((item) => {
    const total = getChargeItemTotalPrice(item);
    if (typeof total === 'number') {
      hasPricedItems = true;
      subtotal += total;
    }
  });

  return {
    hasPricedItems,
    subtotal: hasPricedItems ? subtotal : undefined,
  };
}

export type EncounterComponentSummary = {
  invoiceCount: number;
  pendingCount: number;
  totalCount: number;
  invoiceAmount: number | undefined;
  pendingAmount: number | undefined;
  combinedAmount: number | undefined;
  hasAnyPricedItems: boolean;
  /** Round(invoice / (invoice + pending) * 100). Undefined when neither bucket has a price. */
  invoicedValuePercent: number | undefined;
};

/**
 * Per-encounter component totals for the cost panel filter cards and progress bar.
 * Invoice amount comes from displayItems (invoice lines); pending from uninvoiced ChargeItems.
 */
export function summarizeEncounterComponents(opts: {
  displayItems?: any[];
  uninvoicedItems?: any[];
  /** Prefer shared invoice subtotal from EncounterCostModel when provided. */
  invoiceSubtotal?: number;
  invoiceHasPricedItems?: boolean;
}): EncounterComponentSummary {
  const displayItems = opts.displayItems || [];
  const uninvoicedItems = opts.uninvoicedItems || [];

  const invoiceFromItems = computeDisplayItemsSubtotal(displayItems);
  const pendingFromItems = computeDisplayItemsSubtotal(uninvoicedItems);

  const invoiceHasPriced =
    typeof opts.invoiceHasPricedItems === 'boolean'
      ? opts.invoiceHasPricedItems
      : invoiceFromItems.hasPricedItems;
  const invoiceAmount =
    invoiceHasPriced && typeof opts.invoiceSubtotal === 'number'
      ? opts.invoiceSubtotal
      : invoiceFromItems.subtotal;
  const pendingAmount = pendingFromItems.subtotal;

  const hasAnyPricedItems =
    (invoiceHasPriced && invoiceAmount !== undefined) || pendingFromItems.hasPricedItems;

  let combinedAmount: number | undefined;
  if (hasAnyPricedItems) {
    combinedAmount = (invoiceAmount ?? 0) + (pendingAmount ?? 0);
  }

  let invoicedValuePercent: number | undefined;
  if (
    hasAnyPricedItems &&
    combinedAmount !== undefined &&
    combinedAmount > 0 &&
    (invoiceAmount !== undefined || pendingAmount !== undefined)
  ) {
    const invoicePart = invoiceAmount ?? 0;
    invoicedValuePercent = Math.round((invoicePart / combinedAmount) * 100);
  }

  return {
    invoiceCount: displayItems.length,
    pendingCount: uninvoicedItems.length,
    totalCount: displayItems.length + uninvoicedItems.length,
    invoiceAmount: invoiceHasPriced ? invoiceAmount : undefined,
    pendingAmount,
    combinedAmount,
    hasAnyPricedItems,
    invoicedValuePercent,
  };
}

type PooledChargeItem = {
  item: any;
  sourceIdx: number;
};

/**
 * Assign each pooled ChargeItem to an encounter index by context.reference.
 * Falls back to the source bundle when context is missing or the Encounter is not loaded.
 */
export function assignChargeItemsByContext(
  pooled: PooledChargeItem[],
  encounterIdToIdx: Map<string, number>
): Map<number, any[]> {
  const assigned = new Map<number, any[]>();
  encounterIdToIdx.forEach((idx) => {
    if (!assigned.has(idx)) assigned.set(idx, []);
  });
  pooled.forEach(({ sourceIdx }) => {
    if (!assigned.has(sourceIdx)) assigned.set(sourceIdx, []);
  });

  pooled.forEach(({ item, sourceIdx }) => {
    const contextEncId = getChargeItemContextEncounterId(item);
    const targetIdx =
      contextEncId && encounterIdToIdx.has(contextEncId)
        ? encounterIdToIdx.get(contextEncId)!
        : sourceIdx;
    const list = assigned.get(targetIdx) || [];
    list.push(item);
    assigned.set(targetIdx, list);
  });

  return assigned;
}

/**
 * Collect ChargeItem ids referenced by any visit invoice lineItem.
 */
export function collectReferencedChargeItemIds(visitInvoices: any[]): Set<string> {
  const referenced = new Set<string>();
  (visitInvoices || []).forEach((invoice) => {
    (invoice?.lineItem || []).forEach((lineItem: any) => {
      const chargeItemId = getReferenceResourceId(
        lineItem.chargeItemReference?.reference,
        'ChargeItem'
      );
      if (chargeItemId) referenced.add(chargeItemId);
    });
  });
  return referenced;
}

/**
 * Derive billing status from assigned ChargeItems vs invoice line coverage.
 */
export function resolveEncounterBillingStatus(opts: {
  assignedChargeItemCount: number;
  uninvoicedChargeItemCount: number;
  displayItemCount: number;
}): EncounterBillingStatus {
  const { assignedChargeItemCount, uninvoicedChargeItemCount, displayItemCount } = opts;
  const hasAssigned = assignedChargeItemCount > 0;
  const hasLines = displayItemCount > 0;

  if (!hasAssigned && !hasLines) return 'none';
  if (hasAssigned && !hasLines) return 'awaiting-invoice';
  if (hasLines && uninvoicedChargeItemCount > 0) return 'partial';
  return 'invoiced';
}

export function filterUninvoicedChargeItems(
  assignedItems: any[],
  referencedChargeItemIds: Set<string>
): any[] {
  return (assignedItems || []).filter((item) => {
    if (!item?.id) return true;
    return !referencedChargeItemIds.has(item.id);
  });
}

export function countUninvoicedChargeItems(
  assignedItems: any[],
  referencedChargeItemIds: Set<string>
): number {
  return filterUninvoicedChargeItems(assignedItems, referencedChargeItemIds).length;
}

/**
 * Build per-encounter display rows after ChargeItems have been assigned by context.
 * Only Invoice.lineItem rows are returned (invoice lineup). Unreferenced ChargeItems
 * are tracked via billing status, not listed in displayItems.
 */
export function buildDisplayItemsByEncounterAssignment(opts: {
  encounterCount: number;
  assignedChargeItems: Map<number, any[]>;
  /** Deduped visit invoices in encounter order. */
  visitInvoices: any[];
  /** Invoice dedup key → first encounter index that contained the invoice. */
  invoiceSourceIdx: Map<string, number>;
  allPooledChargeItems: any[];
}): Map<number, any[]> {
  const {
    encounterCount,
    assignedChargeItems,
    visitInvoices,
    invoiceSourceIdx,
    allPooledChargeItems,
  } = opts;

  const result = new Map<number, any[]>();
  for (let i = 0; i < encounterCount; i += 1) {
    result.set(i, []);
  }

  if (!visitInvoices.length) {
    return result;
  }

  const chargeItemIdToEncounterIdx = new Map<string, number>();
  assignedChargeItems.forEach((items, idx) => {
    items.forEach((item) => {
      if (item?.id && !chargeItemIdToEncounterIdx.has(item.id)) {
        chargeItemIdToEncounterIdx.set(item.id, idx);
      }
    });
  });

  visitInvoices.forEach((invoice, invoiceIdx) => {
    const lineItems = [...(invoice.lineItem || [])].sort((a: any, b: any) => {
      const seqA = a.sequence ?? 0;
      const seqB = b.sequence ?? 0;
      return seqA - seqB;
    });

    const invoiceKey = getInvoiceDedupKey(invoice, invoiceIdx);
    const unresolvedFallbackIdx = invoiceSourceIdx.get(invoiceKey) ?? 0;

    lineItems.forEach((lineItem: any) => {
      const chargeItemId = getReferenceResourceId(
        lineItem.chargeItemReference?.reference,
        'ChargeItem'
      );
      const targetChargeItem = chargeItemId
        ? allPooledChargeItems.find((ci: any) => ci.id === chargeItemId)
        : null;

      const displayRow = buildInvoiceLineDisplayItem(lineItem, targetChargeItem ?? null);

      let targetIdx = unresolvedFallbackIdx;
      if (chargeItemId && chargeItemIdToEncounterIdx.has(chargeItemId)) {
        targetIdx = chargeItemIdToEncounterIdx.get(chargeItemId)!;
      }

      const rows = result.get(targetIdx) || [];
      rows.push(displayRow);
      result.set(targetIdx, rows);
    });
  });

  return result;
}

export function buildEncounterCostModel(bundle: unknown, encounterIdx: number): EncounterCostModel {
  const entries = unwrapBundleEntries(bundle);
  const chargeItems = extractChargeItems(entries);
  const invoices = extractInvoices(entries);
  // Invoice lineup only — no invoice means empty display rows.
  const displayItems = invoices.length > 0 ? buildDisplayChargeItems(chargeItems, invoices) : [];
  const { hasPricedItems, subtotal } = computeDisplayItemsSubtotal(displayItems);

  const referencedIds = collectReferencedChargeItemIds(invoices);
  const assignedChargeItemCount = chargeItems.length;
  const uninvoicedItems = filterUninvoicedChargeItems(chargeItems, referencedIds);
  const uninvoicedChargeItemCount = uninvoicedItems.length;
  const billingStatus = resolveEncounterBillingStatus({
    assignedChargeItemCount,
    uninvoicedChargeItemCount,
    displayItemCount: displayItems.length,
  });

  return {
    encounterIdx,
    label: buildEncounterGroupLabel(bundle),
    invoices,
    displayItems,
    hasChargeItems: displayItems.length > 0 || invoices.length > 0,
    hasPricedItems,
    subtotal,
    billingStatus,
    assignedChargeItemCount,
    uninvoicedChargeItemCount,
    uninvoicedItems,
  };
}

export function buildVisitCostSummary(encounters: unknown[]): VisitCostSummary {
  const bundles = encounters || [];

  const perBundle = bundles.map((bundle, encounterIdx) => {
    const entries = unwrapBundleEntries(bundle);
    const encounterResource = getEncounterResourceFromBundle(bundle);
    const encounterId =
      typeof encounterResource?.id === 'string' ? encounterResource.id : undefined;

    return {
      encounterIdx,
      bundle,
      encounterId,
      label: buildEncounterGroupLabel(bundle),
      invoices: extractInvoices(entries),
      sourceChargeItems: extractChargeItems(entries),
    };
  });

  const encounterIdToIdx = new Map<string, number>();
  perBundle.forEach(({ encounterId, encounterIdx }) => {
    if (encounterId && !encounterIdToIdx.has(encounterId)) {
      encounterIdToIdx.set(encounterId, encounterIdx);
    }
  });

  // Pool ChargeItems across bundles; first-seen wins.
  const pooledById = new Map<string, PooledChargeItem>();
  const pooledWithoutId: PooledChargeItem[] = [];

  perBundle.forEach(({ sourceChargeItems, encounterIdx }) => {
    sourceChargeItems.forEach((item) => {
      if (item?.id) {
        if (!pooledById.has(item.id)) {
          pooledById.set(item.id, { item, sourceIdx: encounterIdx });
        }
        return;
      }
      pooledWithoutId.push({ item, sourceIdx: encounterIdx });
    });
  });

  const pooled: PooledChargeItem[] = [...pooledById.values(), ...pooledWithoutId];
  const assignedChargeItems = assignChargeItemsByContext(pooled, encounterIdToIdx);

  // Ensure every encounter index has an array even without an Encounter.id.
  perBundle.forEach(({ encounterIdx }) => {
    if (!assignedChargeItems.has(encounterIdx)) {
      assignedChargeItems.set(encounterIdx, []);
    }
  });

  const invoiceSourceIdx = new Map<string, number>();
  const stubModels: EncounterCostModel[] = perBundle.map((b) => {
    b.invoices.forEach((invoice, idx) => {
      const key = getInvoiceDedupKey(invoice, idx);
      if (!invoiceSourceIdx.has(key)) {
        invoiceSourceIdx.set(key, b.encounterIdx);
      }
    });
    return {
      encounterIdx: b.encounterIdx,
      label: b.label,
      invoices: b.invoices,
      displayItems: [],
      hasChargeItems: false,
      hasPricedItems: false,
      subtotal: undefined,
      billingStatus: 'none' as EncounterBillingStatus,
      assignedChargeItemCount: 0,
      uninvoicedChargeItemCount: 0,
      uninvoicedItems: [],
    };
  });

  const visitInvoices = collectVisitInvoices(stubModels);
  const displayItemsByEncounter = buildDisplayItemsByEncounterAssignment({
    encounterCount: perBundle.length,
    assignedChargeItems,
    visitInvoices,
    invoiceSourceIdx,
    allPooledChargeItems: pooled.map((p) => p.item),
  });
  const referencedChargeItemIds = collectReferencedChargeItemIds(visitInvoices);

  const encounterCosts: EncounterCostModel[] = perBundle.map((b) => {
    const displayItems = displayItemsByEncounter.get(b.encounterIdx) || [];
    const { hasPricedItems, subtotal } = computeDisplayItemsSubtotal(displayItems);
    const assignedItems = assignedChargeItems.get(b.encounterIdx) || [];
    const assignedChargeItemCount = assignedItems.length;
    const uninvoicedItems = filterUninvoicedChargeItems(assignedItems, referencedChargeItemIds);
    const uninvoicedChargeItemCount = uninvoicedItems.length;
    const billingStatus = resolveEncounterBillingStatus({
      assignedChargeItemCount,
      uninvoicedChargeItemCount,
      displayItemCount: displayItems.length,
    });

    return {
      encounterIdx: b.encounterIdx,
      label: b.label,
      invoices: b.invoices,
      displayItems,
      hasChargeItems: displayItems.length > 0 || b.invoices.length > 0,
      hasPricedItems,
      subtotal,
      billingStatus,
      assignedChargeItemCount,
      uninvoicedChargeItemCount,
      uninvoicedItems,
    };
  });

  let grandTotal = 0;
  let hasAnyPricedItems = false;

  encounterCosts.forEach((encounterCost) => {
    if (encounterCost.hasPricedItems && encounterCost.subtotal !== undefined) {
      hasAnyPricedItems = true;
      grandTotal += encounterCost.subtotal;
    }
  });

  return {
    encounterCosts,
    invoices: collectVisitInvoices(encounterCosts),
    hasAnyPricedItems,
    grandTotal: hasAnyPricedItems ? grandTotal : undefined,
  };
}

export function formatCostAmount(
  amount: number | undefined,
  hasPricedItems: boolean,
  options?: { withCurrencySymbol?: boolean }
): string {
  if (!hasPricedItems || amount === undefined) {
    return COST_DATA_UNAVAILABLE_LABEL;
  }
  return formatCurrency(amount, options);
}

/** Summary / accordion amount label driven by billing status. */
export function formatEncounterBillingAmount(
  model: Pick<EncounterCostModel, 'billingStatus' | 'subtotal' | 'hasPricedItems'>,
  options?: { withCurrencySymbol?: boolean }
): string {
  if (model.billingStatus === 'awaiting-invoice') {
    return COST_AWAITING_INVOICE_LABEL;
  }
  if (model.billingStatus === 'none') {
    return COST_DATA_UNAVAILABLE_LABEL;
  }
  return formatCostAmount(model.subtotal, model.hasPricedItems, options);
}

export function formatAwaitingInvoiceBody(assignedChargeItemCount: number): string {
  return `Biaya sudah tercatat (${assignedChargeItemCount} item), invoice belum dikirim`;
}

export function formatPartialInvoiceNote(uninvoicedChargeItemCount: number): string {
  return `${uninvoicedChargeItemCount} item belum masuk invoice`;
}

/** Chip / table label for encounter invoice coverage. No label when status is `none`. */
export function getEncounterBillingStatusLabel(status: EncounterBillingStatus): string | undefined {
  switch (status) {
    case 'invoiced':
      return 'Sudah masuk invoice';
    case 'partial':
      return 'Sebagian masuk invoice';
    case 'awaiting-invoice':
      return 'Belum dikirim ke invoice';
    default:
      return undefined;
  }
}

export type EncounterBillingStatusChipColor = 'success' | 'info' | 'warning';

export function getEncounterBillingStatusChipColor(
  status: EncounterBillingStatus
): EncounterBillingStatusChipColor | undefined {
  switch (status) {
    case 'invoiced':
      return 'success';
    case 'partial':
      return 'info';
    case 'awaiting-invoice':
      return 'warning';
    default:
      return undefined;
  }
}

/**
 * Format a summary bucket amount.
 * Empty bucket → Rp 0; items without Kemkes price → unavailable; otherwise currency.
 */
export function formatBucketAmount(
  amount: number | undefined,
  itemCount: number,
  options?: { withCurrencySymbol?: boolean }
): string {
  if (itemCount === 0) {
    return formatCurrency(0, options);
  }
  if (amount === undefined) {
    return COST_DATA_UNAVAILABLE_LABEL;
  }
  return formatCurrency(amount, options);
}

export type VisitComponentSummary = EncounterComponentSummary & {
  /** Sum of priced invoice-line amounts across encounters (excludes pending). */
  invoicedComponentTotal: number | undefined;
};

/**
 * Roll up per-encounter component summaries for the visit summary table / progress bar.
 */
export function summarizeVisitComponents(
  encounterCosts: EncounterCostModel[]
): VisitComponentSummary {
  let invoiceCount = 0;
  let pendingCount = 0;
  let invoiceAmountSum = 0;
  let pendingAmountSum = 0;
  let hasInvoicePriced = false;
  let hasPendingPriced = false;

  (encounterCosts || []).forEach((encounterCost) => {
    const summary = summarizeEncounterComponents({
      displayItems: encounterCost.displayItems,
      uninvoicedItems: encounterCost.uninvoicedItems,
      invoiceSubtotal: encounterCost.subtotal,
      invoiceHasPricedItems: encounterCost.hasPricedItems,
    });
    invoiceCount += summary.invoiceCount;
    pendingCount += summary.pendingCount;
    if (summary.invoiceAmount !== undefined) {
      hasInvoicePriced = true;
      invoiceAmountSum += summary.invoiceAmount;
    }
    if (summary.pendingAmount !== undefined) {
      hasPendingPriced = true;
      pendingAmountSum += summary.pendingAmount;
    }
  });

  const hasAnyPricedItems = hasInvoicePriced || hasPendingPriced;
  const invoiceAmount = hasInvoicePriced ? invoiceAmountSum : undefined;
  const pendingAmount = hasPendingPriced ? pendingAmountSum : undefined;

  let combinedAmount: number | undefined;
  if (hasAnyPricedItems) {
    combinedAmount = (invoiceAmount ?? 0) + (pendingAmount ?? 0);
  }

  let invoicedValuePercent: number | undefined;
  if (hasAnyPricedItems && combinedAmount !== undefined && combinedAmount > 0) {
    invoicedValuePercent = Math.round(((invoiceAmount ?? 0) / combinedAmount) * 100);
  }

  return {
    invoiceCount,
    pendingCount,
    totalCount: invoiceCount + pendingCount,
    invoiceAmount,
    pendingAmount,
    combinedAmount,
    hasAnyPricedItems,
    invoicedValuePercent,
    invoicedComponentTotal: invoiceAmount,
  };
}

/** Raw document amount from Invoice resource fields (same order as InvoiceCards). */
export function getInvoiceDocumentAmount(invoice: any): number | undefined {
  const raw =
    invoice?.totalNet?.value ??
    invoice?.totalGross?.value ??
    invoice?.totalPriceComponent?.[0]?.amount?.value ??
    invoice?.total?.value;
  if (raw === null || raw === undefined || raw === '') return undefined;
  const num = typeof raw === 'number' ? raw : Number(raw);
  return Number.isNaN(num) ? undefined : num;
}

/** Sum of document amounts across deduped invoices. Undefined when none are priced. */
export function sumInvoiceDocumentAmounts(invoices: any[]): number | undefined {
  let sum = 0;
  let hasAny = false;
  (invoices || []).forEach((invoice) => {
    const amount = getInvoiceDocumentAmount(invoice);
    if (amount !== undefined) {
      hasAny = true;
      sum += amount;
    }
  });
  return hasAny ? sum : undefined;
}

const INVOICE_STATUS_LABELS: Record<string, string> = {
  issued: 'Diterbitkan',
  draft: 'Draf',
  balanced: 'Lunas',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
};

/** Indonesian label for FHIR Invoice.status; unknown values returned as-is. */
export function getInvoiceStatusLabel(status: unknown): string {
  if (typeof status !== 'string' || !status) return '-';
  const mapped = INVOICE_STATUS_LABELS[status.toLowerCase()];
  return mapped || status;
}

/**
 * Encounter labels covered by an invoice: services whose display rows reference
 * ChargeItems on this invoice. Falls back to the encounter that contained the invoice.
 */
export function getInvoiceCoveredServiceLabels(
  invoice: any,
  encounterCosts: EncounterCostModel[]
): string[] {
  const costs = encounterCosts || [];
  if (!invoice || costs.length === 0) return [];

  const referencedIds = new Set<string>();
  (invoice.lineItem || []).forEach((lineItem: any) => {
    const chargeItemId = getReferenceResourceId(
      lineItem.chargeItemReference?.reference,
      'ChargeItem'
    );
    if (chargeItemId) referencedIds.add(chargeItemId);
  });

  const labels: string[] = [];
  const seen = new Set<string>();

  if (referencedIds.size > 0) {
    costs.forEach((encounterCost) => {
      const hit = (encounterCost.displayItems || []).some((item) => {
        if (item?.id && referencedIds.has(item.id)) return true;
        const lineRef = getReferenceResourceId(
          item?._invoiceLineItem?.chargeItemReference?.reference,
          'ChargeItem'
        );
        return Boolean(lineRef && referencedIds.has(lineRef));
      });
      if (hit && encounterCost.label && !seen.has(encounterCost.label)) {
        seen.add(encounterCost.label);
        labels.push(encounterCost.label);
      }
    });
  }

  if (labels.length > 0) return labels;

  // Fallback: encounter that contained this invoice in its bundle.
  const invoiceKey = getInvoiceDedupKey(invoice);
  for (const encounterCost of costs) {
    const contained = (encounterCost.invoices || []).some(
      (inv, idx) => getInvoiceDedupKey(inv, idx) === invoiceKey
    );
    if (contained && encounterCost.label) {
      return [encounterCost.label];
    }
  }

  return [];
}
