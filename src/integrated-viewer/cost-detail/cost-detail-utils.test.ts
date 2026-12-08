import { it, expect, describe } from 'vitest';

import {
  CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL,
  CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL,
} from '../utils/fhir-helpers';
import {
  extractInvoices,
  formatCostAmount,
  extractChargeItems,
  formatBucketAmount,
  unwrapBundleEntries,
  collectVisitInvoices,
  buildVisitCostSummary,
  getInvoiceStatusLabel,
  getReferenceResourceId,
  buildEncounterCostModel,
  buildDisplayChargeItems,
  summarizeVisitComponents,
  getInvoiceDocumentAmount,
  sumInvoiceDocumentAmounts,
  computeDisplayItemsSubtotal,
  COST_DATA_UNAVAILABLE_LABEL,
  COST_AWAITING_INVOICE_LABEL,
  summarizeEncounterComponents,
  formatEncounterBillingAmount,
  getInvoiceCoveredServiceLabels,
  getEncounterBillingStatusLabel,
  getChargeItemContextEncounterId,
  getEncounterBillingStatusChipColor,
} from './cost-detail-utils';

function pricedChargeItem(id: string, total: number, unit = total, contextEncounterId?: string) {
  return {
    resourceType: 'ChargeItem',
    id,
    code: {
      coding: [{ code: id, display: `Item ${id}` }],
    },
    quantity: { value: 1 },
    ...(contextEncounterId ? { context: { reference: `Encounter/${contextEncounterId}` } } : {}),
    extension: [
      {
        url: CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL,
        valueMoney: { currency: 'IDR', value: unit },
      },
      {
        url: CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL,
        valueMoney: { currency: 'IDR', value: total },
      },
    ],
  };
}

function bundleWithEntries(resources: any[]) {
  return {
    resourceType: 'Bundle',
    entry: resources.map((resource) => ({ resource })),
  };
}

describe('unwrapBundleEntries / extractors', () => {
  it('unwraps bundle entry.resource and raw resources', () => {
    const entries = unwrapBundleEntries({
      entry: [
        { resource: { resourceType: 'ChargeItem', id: 'a' } },
        { resourceType: 'Invoice', id: 'b' },
      ],
    });
    expect(entries).toHaveLength(2);
    expect(entries[0].id).toBe('a');
    expect(entries[1].id).toBe('b');
  });

  it('extracts ChargeItem including loose code.coding resources', () => {
    const entries = [
      { resourceType: 'ChargeItem', id: 'ci-1' },
      { code: { coding: [{ code: 'x' }] }, id: 'loose' },
      { resourceType: 'Observation', id: 'obs' },
    ];
    const chargeItems = extractChargeItems(entries);
    expect(chargeItems.map((c) => c.id)).toEqual(['ci-1', 'loose']);
  });

  it('extracts Invoice resources only', () => {
    const invoices = extractInvoices([
      { resourceType: 'Invoice', id: 'inv-1' },
      { resourceType: 'ChargeItem', id: 'ci-1' },
    ]);
    expect(invoices).toHaveLength(1);
    expect(invoices[0].id).toBe('inv-1');
  });

  it('omits entered-in-error ChargeItem and Invoice from display extractors', () => {
    const entries = [
      { resourceType: 'ChargeItem', id: 'ci-ok', status: 'billable' },
      { resourceType: 'ChargeItem', id: 'ci-bad', status: 'entered-in-error' },
      { resourceType: 'Invoice', id: 'inv-ok', status: 'issued' },
      { resourceType: 'Invoice', id: 'inv-bad', status: 'entered-in-error' },
    ];
    expect(extractChargeItems(entries).map((c) => c.id)).toEqual(['ci-ok']);
    expect(extractInvoices(entries).map((i) => i.id)).toEqual(['inv-ok']);
    expect(entries).toHaveLength(4);
  });
});

describe('buildDisplayChargeItems', () => {
  it('returns charge items when no invoices exist', () => {
    const items = [pricedChargeItem('ci-1', 1000), pricedChargeItem('ci-2', 2000)];
    expect(buildDisplayChargeItems(items, [])).toHaveLength(2);
  });

  it('orders by invoice lineItem.sequence and resolves chargeItemReference', () => {
    const ci1 = pricedChargeItem('ci-1', 1000);
    const ci2 = pricedChargeItem('ci-2', 2000);
    const invoice = {
      resourceType: 'Invoice',
      id: 'inv-1',
      lineItem: [
        {
          sequence: 2,
          chargeItemReference: { reference: 'ChargeItem/ci-1' },
          priceComponent: [{ code: { coding: [{ code: 'A', display: 'From Invoice A' }] } }],
        },
        {
          sequence: 1,
          chargeItemReference: { reference: 'ChargeItem/ci-2' },
          priceComponent: [{ code: { coding: [{ code: 'B', display: 'From Invoice B' }] } }],
        },
      ],
    };

    const display = buildDisplayChargeItems([ci1, ci2], [invoice]);
    expect(display).toHaveLength(2);
    expect(display[0].id).toBe('ci-2');
    expect(display[0].code.coding[0].display).toBe('From Invoice B');
    expect(display[1].id).toBe('ci-1');
    // Prices remain from ChargeItem extensions, not invoice priceComponent.
    expect(display[0].extension).toEqual(ci2.extension);
  });
});

describe('computeDisplayItemsSubtotal', () => {
  it('sums Kemkes totalPrice only and marks priced items', () => {
    const result = computeDisplayItemsSubtotal([
      pricedChargeItem('a', 1000),
      pricedChargeItem('b', 2500),
      { resourceType: 'ChargeItem', id: 'no-price' },
    ]);
    expect(result.hasPricedItems).toBe(true);
    expect(result.subtotal).toBe(3500);
  });

  it('treats valid zero as priced, not unavailable', () => {
    const result = computeDisplayItemsSubtotal([pricedChargeItem('zero', 0)]);
    expect(result.hasPricedItems).toBe(true);
    expect(result.subtotal).toBe(0);
  });

  it('returns unavailable when no priced totals exist', () => {
    const result = computeDisplayItemsSubtotal([
      { resourceType: 'ChargeItem', id: 'a', unitPrice: 999, total: 999 },
    ]);
    expect(result.hasPricedItems).toBe(false);
    expect(result.subtotal).toBeUndefined();
  });
});

describe('buildEncounterCostModel / buildVisitCostSummary', () => {
  it('marks charge items without invoice as awaiting with empty display rows', () => {
    const bundle = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-1',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-15T08:00:00+07:00' },
      },
      pricedChargeItem('ci-1', 150000),
    ]);

    const model = buildEncounterCostModel(bundle, 0);
    expect(model.encounterIdx).toBe(0);
    expect(model.label).toContain('Rawat Jalan');
    expect(model.displayItems).toHaveLength(0);
    expect(model.hasPricedItems).toBe(false);
    expect(model.subtotal).toBeUndefined();
    expect(model.billingStatus).toBe('awaiting-invoice');
    expect(model.assignedChargeItemCount).toBe(1);
    expect(model.uninvoicedChargeItemCount).toBe(1);
    expect(model.uninvoicedItems.map((item) => item.id)).toEqual(['ci-1']);
  });

  it('keeps awaiting encounters out of grand total when no invoice lineup exists', () => {
    const withCharges = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-priced',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-15T08:00:00+07:00' },
      },
      pricedChargeItem('ci-1', 100000),
      pricedChargeItem('ci-2', 50000),
    ]);
    const empty = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-empty',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-12T08:00:00+07:00' },
      },
    ]);
    const unpriced = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-unpriced',
        class: { coding: [{ code: 'IMP', display: 'inpatient' }] },
        period: { start: '2026-09-10T08:00:00+07:00' },
      },
      { resourceType: 'ChargeItem', id: 'ci-x', code: { coding: [{ code: 'x' }] } },
    ]);

    const summary = buildVisitCostSummary([withCharges, empty, unpriced]);
    expect(summary.encounterCosts).toHaveLength(3);
    expect(summary.encounterCosts[0].billingStatus).toBe('awaiting-invoice');
    expect(summary.encounterCosts[0].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[0].assignedChargeItemCount).toBe(2);
    expect(summary.encounterCosts[0].uninvoicedItems.map((item) => item.id).sort()).toEqual([
      'ci-1',
      'ci-2',
    ]);
    expect(summary.encounterCosts[0].subtotal).toBeUndefined();
    expect(summary.encounterCosts[1].billingStatus).toBe('none');
    expect(summary.encounterCosts[1].uninvoicedItems).toHaveLength(0);
    expect(summary.encounterCosts[2].billingStatus).toBe('awaiting-invoice');
    expect(summary.encounterCosts[2].assignedChargeItemCount).toBe(1);
    expect(summary.encounterCosts[2].uninvoicedItems.map((item) => item.id)).toEqual(['ci-x']);
    expect(summary.hasAnyPricedItems).toBe(false);
    expect(summary.grandTotal).toBeUndefined();
  });

  it('returns undefined grand total when no encounter has priced items', () => {
    const summary = buildVisitCostSummary([
      bundleWithEntries([
        {
          resourceType: 'Encounter',
          id: 'enc-1',
          class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        },
      ]),
    ]);
    expect(summary.hasAnyPricedItems).toBe(false);
    expect(summary.grandTotal).toBeUndefined();
    expect(summary.invoices).toEqual([]);
    expect(summary.encounterCosts[0].billingStatus).toBe('none');
  });

  it('collects visit-level invoices in encounter order and dedupes by id', () => {
    const encA = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-a',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-15T08:00:00+07:00' },
      },
      pricedChargeItem('ci-1', 10000),
      {
        resourceType: 'Invoice',
        id: 'inv-shared',
        status: 'issued',
        totalNet: { value: 10000, currency: 'IDR' },
        lineItem: [{ sequence: 1, chargeItemReference: { reference: 'ChargeItem/ci-1' } }],
      },
      {
        resourceType: 'Invoice',
        id: 'inv-a-only',
        status: 'issued',
        identifier: [{ value: 'INV-A' }],
      },
    ]);
    const encB = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-b',
        class: { coding: [{ code: 'IMP', display: 'inpatient' }] },
        period: { start: '2026-10-01T08:00:00+07:00' },
      },
      {
        resourceType: 'Invoice',
        id: 'inv-shared',
        status: 'issued',
        totalNet: { value: 10000, currency: 'IDR' },
      },
      {
        resourceType: 'Invoice',
        id: 'inv-b-only',
        status: 'draft',
      },
    ]);

    const summary = buildVisitCostSummary([encA, encB]);
    expect(summary.invoices.map((inv) => inv.id)).toEqual([
      'inv-shared',
      'inv-a-only',
      'inv-b-only',
    ]);
    expect(collectVisitInvoices(summary.encounterCosts)).toHaveLength(3);
    expect(summary.encounterCosts[0].displayItems.map((item) => item.id)).toEqual(['ci-1']);
    expect(summary.encounterCosts[0].billingStatus).toBe('invoiced');
  });

  it('assigns ChargeItems by context without listing them until invoiced', () => {
    const itemForB = pricedChargeItem('ci-moved', 110000, 110000, 'enc-b');
    const encA = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-a',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-21T08:00:00+07:00' },
      },
      itemForB,
      pricedChargeItem('ci-a-local', 5000, 5000, 'enc-a'),
    ]);
    const encB = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-b',
        class: { coding: [{ code: 'IMP', display: 'inpatient' }] },
        period: { start: '2026-10-01T08:00:00+07:00' },
      },
      pricedChargeItem('ci-b-local', 20000, 20000, 'enc-b'),
    ]);

    const summary = buildVisitCostSummary([encA, encB]);
    expect(summary.encounterCosts[0].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[0].billingStatus).toBe('awaiting-invoice');
    expect(summary.encounterCosts[0].assignedChargeItemCount).toBe(1);
    expect(summary.encounterCosts[0].uninvoicedItems.map((item) => item.id)).toEqual([
      'ci-a-local',
    ]);
    expect(summary.encounterCosts[1].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[1].billingStatus).toBe('awaiting-invoice');
    expect(summary.encounterCosts[1].assignedChargeItemCount).toBe(2);
    expect(summary.encounterCosts[1].uninvoicedItems.map((item) => item.id).sort()).toEqual([
      'ci-b-local',
      'ci-moved',
    ]);
    expect(summary.grandTotal).toBeUndefined();
  });

  it('dedupes the same ChargeItem id across bundles and awaits invoice on owner', () => {
    const shared = pricedChargeItem('ci-shared', 110000, 110000, 'enc-b');
    const encA = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-a',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-21T08:00:00+07:00' },
      },
      shared,
    ]);
    const encB = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-b',
        class: { coding: [{ code: 'IMP', display: 'inpatient' }] },
        period: { start: '2026-10-01T08:00:00+07:00' },
      },
      { ...shared },
    ]);

    const summary = buildVisitCostSummary([encA, encB]);
    expect(summary.encounterCosts[0].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[0].assignedChargeItemCount).toBe(0);
    expect(summary.encounterCosts[0].billingStatus).toBe('none');
    expect(summary.encounterCosts[0].uninvoicedItems).toHaveLength(0);
    expect(summary.encounterCosts[1].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[1].assignedChargeItemCount).toBe(1);
    expect(summary.encounterCosts[1].billingStatus).toBe('awaiting-invoice');
    expect(summary.encounterCosts[1].uninvoicedItems.map((item) => item.id)).toEqual(['ci-shared']);
    expect(summary.grandTotal).toBeUndefined();
  });

  it('places invoice lines on the encounter that owns the ChargeItem by context', () => {
    const moved = pricedChargeItem('ci-1', 10000, 10000, 'enc-b');
    const localB = pricedChargeItem('ci-2', 30000, 30000, 'enc-b');
    const encA = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-a',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-21T08:00:00+07:00' },
      },
      moved,
      localB,
      {
        resourceType: 'Invoice',
        id: 'inv-1',
        status: 'issued',
        lineItem: [
          { sequence: 2, chargeItemReference: { reference: 'ChargeItem/ci-1' } },
          { sequence: 1, chargeItemReference: { reference: 'ChargeItem/ci-2' } },
        ],
      },
    ]);
    const encB = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-b',
        class: { coding: [{ code: 'IMP', display: 'inpatient' }] },
        period: { start: '2026-10-01T08:00:00+07:00' },
      },
    ]);

    const summary = buildVisitCostSummary([encA, encB]);
    expect(summary.encounterCosts[0].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[0].billingStatus).toBe('none');
    expect(summary.encounterCosts[1].displayItems.map((item) => item.id)).toEqual(['ci-2', 'ci-1']);
    expect(summary.encounterCosts[1].billingStatus).toBe('invoiced');
    expect(summary.encounterCosts[1].subtotal).toBe(40000);
    expect(summary.grandTotal).toBe(40000);
  });

  it('keeps ChargeItems without context on their source bundle as awaiting', () => {
    const encA = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-a',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-21T08:00:00+07:00' },
      },
      pricedChargeItem('ci-no-ctx', 7500),
    ]);
    const encB = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-b',
        class: { coding: [{ code: 'IMP', display: 'inpatient' }] },
        period: { start: '2026-10-01T08:00:00+07:00' },
      },
    ]);

    const summary = buildVisitCostSummary([encA, encB]);
    expect(summary.encounterCosts[0].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[0].billingStatus).toBe('awaiting-invoice');
    expect(summary.encounterCosts[0].assignedChargeItemCount).toBe(1);
    expect(summary.encounterCosts[0].uninvoicedItems.map((item) => item.id)).toEqual(['ci-no-ctx']);
    expect(summary.encounterCosts[1].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[1].billingStatus).toBe('none');
    expect(summary.encounterCosts[1].uninvoicedItems).toHaveLength(0);
  });

  it('marks partial when invoice covers only some assigned ChargeItems', () => {
    const enc = bundleWithEntries([
      {
        resourceType: 'Encounter',
        id: 'enc-partial',
        class: { coding: [{ code: 'AMB', display: 'ambulatory' }] },
        period: { start: '2026-09-15T08:00:00+07:00' },
      },
      pricedChargeItem('ci-1', 20000, 20000, 'enc-partial'),
      pricedChargeItem('ci-2', 30000, 30000, 'enc-partial'),
      {
        resourceType: 'Invoice',
        id: 'inv-partial',
        status: 'issued',
        lineItem: [{ sequence: 1, chargeItemReference: { reference: 'ChargeItem/ci-1' } }],
      },
    ]);

    const summary = buildVisitCostSummary([enc]);
    const model = summary.encounterCosts[0];
    expect(model.displayItems.map((item) => item.id)).toEqual(['ci-1']);
    expect(model.billingStatus).toBe('partial');
    expect(model.assignedChargeItemCount).toBe(2);
    expect(model.uninvoicedChargeItemCount).toBe(1);
    expect(model.uninvoicedItems.map((item) => item.id)).toEqual(['ci-2']);
    expect(model.subtotal).toBe(20000);
    expect(summary.grandTotal).toBe(20000);
  });
});

describe('getReferenceResourceId / getChargeItemContextEncounterId', () => {
  it('parses Encounter ids from relative, absolute, and history references', () => {
    expect(getReferenceResourceId('Encounter/enc-1', 'Encounter')).toBe('enc-1');
    expect(getReferenceResourceId('https://example.org/fhir/Encounter/enc-1', 'Encounter')).toBe(
      'enc-1'
    );
    expect(getReferenceResourceId('Encounter/enc-1/_history/v3', 'Encounter')).toBe('enc-1');
    expect(getReferenceResourceId('EpisodeOfCare/ep-1', 'Encounter')).toBeUndefined();
  });

  it('reads context.reference from ChargeItem', () => {
    expect(
      getChargeItemContextEncounterId({
        context: { reference: 'Encounter/a19394f1-7299-4a3f-9f7d-a7121d33b996' },
      })
    ).toBe('a19394f1-7299-4a3f-9f7d-a7121d33b996');
  });
});

describe('formatCostAmount / formatEncounterBillingAmount', () => {
  it('formats priced amounts and keeps zero visible', () => {
    expect(formatCostAmount(0, true)).toContain('0');
    expect(formatCostAmount(150000, true, { withCurrencySymbol: true })).toMatch(
      /150\.?000|150000/
    );
  });

  it('returns unavailable label when not priced', () => {
    expect(formatCostAmount(undefined, false)).toBe(COST_DATA_UNAVAILABLE_LABEL);
    expect(formatCostAmount(0, false)).toBe(COST_DATA_UNAVAILABLE_LABEL);
  });

  it('uses awaiting and unavailable labels by billing status', () => {
    expect(
      formatEncounterBillingAmount({
        billingStatus: 'awaiting-invoice',
        subtotal: undefined,
        hasPricedItems: false,
      })
    ).toBe(COST_AWAITING_INVOICE_LABEL);
    expect(
      formatEncounterBillingAmount({
        billingStatus: 'none',
        subtotal: undefined,
        hasPricedItems: false,
      })
    ).toBe(COST_DATA_UNAVAILABLE_LABEL);
    expect(
      formatEncounterBillingAmount({
        billingStatus: 'invoiced',
        subtotal: 10000,
        hasPricedItems: true,
      })
    ).toContain('10');
  });
});

describe('summarizeEncounterComponents', () => {
  it('sums counts and amounts across invoice and pending buckets', () => {
    const summary = summarizeEncounterComponents({
      displayItems: [pricedChargeItem('inv-1', 100000), pricedChargeItem('inv-2', 50000)],
      uninvoicedItems: [pricedChargeItem('pen-1', 25000)],
    });

    expect(summary.invoiceCount).toBe(2);
    expect(summary.pendingCount).toBe(1);
    expect(summary.totalCount).toBe(3);
    expect(summary.invoiceAmount).toBe(150000);
    expect(summary.pendingAmount).toBe(25000);
    expect(summary.combinedAmount).toBe(175000);
    expect(summary.hasAnyPricedItems).toBe(true);
    expect(summary.invoicedValuePercent).toBe(86);
  });

  it('rounds 730000 / 1203927 to 61 percent', () => {
    const summary = summarizeEncounterComponents({
      displayItems: [pricedChargeItem('inv', 730000)],
      uninvoicedItems: [pricedChargeItem('pen', 473927)],
    });

    expect(summary.invoiceAmount).toBe(730000);
    expect(summary.pendingAmount).toBe(473927);
    expect(summary.combinedAmount).toBe(1203927);
    expect(summary.invoicedValuePercent).toBe(61);
  });

  it('prefers shared invoice subtotal when provided', () => {
    const summary = summarizeEncounterComponents({
      displayItems: [pricedChargeItem('inv', 1)],
      uninvoicedItems: [],
      invoiceSubtotal: 730000,
      invoiceHasPricedItems: true,
    });

    expect(summary.invoiceAmount).toBe(730000);
    expect(summary.combinedAmount).toBe(730000);
    expect(summary.invoicedValuePercent).toBe(100);
  });

  it('omits percent when neither bucket has a price', () => {
    const summary = summarizeEncounterComponents({
      displayItems: [{ resourceType: 'ChargeItem', id: 'bare' }],
      uninvoicedItems: [],
    });

    expect(summary.hasAnyPricedItems).toBe(false);
    expect(summary.invoicedValuePercent).toBeUndefined();
    expect(summary.combinedAmount).toBeUndefined();
  });
});

describe('billing status labels / bucket amounts / visit rollup', () => {
  it('maps billing status to Indonesian labels and chip colors', () => {
    expect(getEncounterBillingStatusLabel('invoiced')).toBe('Sudah masuk invoice');
    expect(getEncounterBillingStatusLabel('partial')).toBe('Sebagian masuk invoice');
    expect(getEncounterBillingStatusLabel('awaiting-invoice')).toBe('Belum dikirim ke invoice');
    expect(getEncounterBillingStatusLabel('none')).toBeUndefined();
    expect(getEncounterBillingStatusChipColor('invoiced')).toBe('success');
    expect(getEncounterBillingStatusChipColor('partial')).toBe('info');
    expect(getEncounterBillingStatusChipColor('awaiting-invoice')).toBe('warning');
    expect(getEncounterBillingStatusChipColor('none')).toBeUndefined();
  });

  it('formats empty buckets as Rp 0 and unpriced items as unavailable', () => {
    expect(formatBucketAmount(undefined, 0, { withCurrencySymbol: true })).toMatch(/0/);
    expect(formatBucketAmount(undefined, 2)).toBe(COST_DATA_UNAVAILABLE_LABEL);
    expect(formatBucketAmount(50000, 1, { withCurrencySymbol: true })).toMatch(/50/);
  });

  it('rolls up component summaries across encounters', () => {
    const visit = buildVisitCostSummary([
      {
        resourceType: 'Bundle',
        entry: [
          {
            resource: {
              resourceType: 'Encounter',
              id: 'enc-a',
              class: { coding: [{ code: 'IMP', display: 'inpatient' }] },
              period: { start: '2025-11-17T00:00:00Z' },
            },
          },
          { resource: pricedChargeItem('ci-inv', 100000, 100000, 'enc-a') },
          { resource: pricedChargeItem('ci-pen', 50000, 50000, 'enc-a') },
          {
            resource: {
              resourceType: 'Invoice',
              id: 'inv-1',
              status: 'issued',
              totalNet: { value: 120000, currency: 'IDR' },
              lineItem: [
                {
                  sequence: 1,
                  chargeItemReference: { reference: 'ChargeItem/ci-inv' },
                  priceComponent: [
                    {
                      code: {
                        coding: [{ code: 'A', display: 'A' }],
                      },
                    },
                  ],
                },
              ],
            },
          },
        ],
      },
    ]);

    const rollup = summarizeVisitComponents(visit.encounterCosts);
    expect(rollup.invoiceCount).toBe(1);
    expect(rollup.pendingCount).toBe(1);
    expect(rollup.invoiceAmount).toBe(100000);
    expect(rollup.pendingAmount).toBe(50000);
    expect(rollup.combinedAmount).toBe(150000);
    expect(rollup.invoicedValuePercent).toBe(67);
    expect(rollup.invoicedComponentTotal).toBe(100000);
  });
});

describe('invoice document helpers', () => {
  it('reads document amount and sums across invoices', () => {
    expect(getInvoiceDocumentAmount({ totalNet: { value: 1000 } })).toBe(1000);
    expect(getInvoiceDocumentAmount({ totalGross: { value: 2000 } })).toBe(2000);
    expect(getInvoiceDocumentAmount({})).toBeUndefined();
    expect(
      sumInvoiceDocumentAmounts([
        { totalNet: { value: 1000 } },
        { totalGross: { value: 2500 } },
        {},
      ])
    ).toBe(3500);
    expect(sumInvoiceDocumentAmounts([{}])).toBeUndefined();
  });

  it('maps invoice status to Indonesian labels', () => {
    expect(getInvoiceStatusLabel('issued')).toBe('Diterbitkan');
    expect(getInvoiceStatusLabel('draft')).toBe('Draf');
    expect(getInvoiceStatusLabel('balanced')).toBe('Lunas');
    expect(getInvoiceStatusLabel('cancelled')).toBe('Dibatalkan');
    expect(getInvoiceStatusLabel('unknown-status')).toBe('unknown-status');
    expect(getInvoiceStatusLabel(undefined)).toBe('-');
  });

  it('resolves covered service labels from invoice line ChargeItems', () => {
    const visit = buildVisitCostSummary([
      {
        resourceType: 'Bundle',
        entry: [
          {
            resource: {
              resourceType: 'Encounter',
              id: 'enc-a',
              class: { coding: [{ code: 'IMP', display: 'inpatient encounter' }] },
              period: { start: '2025-11-17T00:00:00Z' },
            },
          },
          { resource: pricedChargeItem('ci-1', 10000, 10000, 'enc-a') },
          {
            resource: {
              resourceType: 'Invoice',
              id: 'inv-cover',
              status: 'issued',
              totalNet: { value: 10000 },
              lineItem: [
                {
                  sequence: 1,
                  chargeItemReference: { reference: 'ChargeItem/ci-1' },
                  priceComponent: [{ code: { coding: [{ code: 'X', display: 'X' }] } }],
                },
              ],
            },
          },
        ],
      },
    ]);

    const invoice = visit.invoices[0];
    const labels = getInvoiceCoveredServiceLabels(invoice, visit.encounterCosts);
    expect(labels.length).toBe(1);
    expect(labels[0]).toMatch(/inpatient|Rawat|enc/i);
  });
});
