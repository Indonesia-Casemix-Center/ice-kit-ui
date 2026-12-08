import { it, expect, describe } from 'vitest';

import {
  CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL,
  CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL,
} from '../utils/fhir-helpers';
import {
  isCostDomainActiveId,
  buildVisitCostSummary,
  getEncounterCostPanelId,
  COST_DATA_UNAVAILABLE_LABEL,
  COST_AWAITING_INVOICE_LABEL,
  formatEncounterBillingAmount,
} from './cost-detail-utils';

function pricedChargeItem(id: string, total: number) {
  return {
    resourceType: 'ChargeItem',
    id,
    code: { coding: [{ code: id, display: `Item ${id}` }] },
    extension: [
      {
        url: CHARGE_ITEM_UNIT_PRICE_EXTENSION_URL,
        valueMoney: { currency: 'IDR', value: total },
      },
      {
        url: CHARGE_ITEM_TOTAL_PRICE_EXTENSION_URL,
        valueMoney: { currency: 'IDR', value: total },
      },
    ],
  };
}

function encounterBundle(opts: {
  id: string;
  classCode: string;
  classDisplay: string;
  start: string;
  chargeItems?: any[];
  invoices?: any[];
}) {
  return {
    resourceType: 'Bundle',
    entry: [
      {
        resource: {
          resourceType: 'Encounter',
          id: opts.id,
          class: { coding: [{ code: opts.classCode, display: opts.classDisplay }] },
          period: { start: opts.start },
        },
      },
      ...(opts.chargeItems || []).map((resource) => ({ resource })),
      ...(opts.invoices || []).map((resource) => ({ resource })),
    ],
  };
}

describe('EncounterCostDetail navigation contract', () => {
  it('uses stable panel ids for sidebar and accordion anchors', () => {
    expect(getEncounterCostPanelId(0)).toBe('enc-charge-items-0');
    expect(getEncounterCostPanelId(3)).toBe('enc-charge-items-3');
  });

  it('marks cost-section, cost-summary, and encounter panels as cost-domain active', () => {
    expect(isCostDomainActiveId('cost-section')).toBe(true);
    expect(isCostDomainActiveId('cost-summary')).toBe(true);
    expect(isCostDomainActiveId('enc-charge-items-1')).toBe(true);
    expect(isCostDomainActiveId('enc-detail-0')).toBe(false);
    expect(isCostDomainActiveId('klaim-section')).toBe(false);
    expect(isCostDomainActiveId(null)).toBe(false);
  });
});

describe('EncounterCostDetail summary / accordion data contract', () => {
  const encounters = [
    encounterBundle({
      id: 'enc-a',
      classCode: 'AMB',
      classDisplay: 'ambulatory',
      start: '2026-09-15T08:00:00+07:00',
      chargeItems: [pricedChargeItem('ci-a', 100000)],
    }),
    encounterBundle({
      id: 'enc-b',
      classCode: 'AMB',
      classDisplay: 'ambulatory',
      start: '2026-09-12T08:00:00+07:00',
    }),
  ];

  it('preserves encounter order for summary rows and accordion panels', () => {
    const summary = buildVisitCostSummary(encounters);
    expect(summary.encounterCosts.map((c) => c.encounterIdx)).toEqual([0, 1]);
    expect(summary.encounterCosts[0].label).toContain('15');
    expect(summary.encounterCosts[1].label).toContain('12');
    expect(getEncounterCostPanelId(summary.encounterCosts[0].encounterIdx)).toBe(
      'enc-charge-items-0'
    );
    expect(getEncounterCostPanelId(summary.encounterCosts[1].encounterIdx)).toBe(
      'enc-charge-items-1'
    );
  });

  it('shows awaiting invoice for charge items and unavailable when none exist', () => {
    const summary = buildVisitCostSummary(encounters);
    expect(summary.encounterCosts[0].billingStatus).toBe('awaiting-invoice');
    expect(formatEncounterBillingAmount(summary.encounterCosts[0])).toBe(
      COST_AWAITING_INVOICE_LABEL
    );
    expect(summary.encounterCosts[0].displayItems).toHaveLength(0);
    expect(summary.encounterCosts[0].assignedChargeItemCount).toBe(1);
    expect(summary.encounterCosts[0].uninvoicedItems.map((item) => item.id)).toEqual(['ci-a']);
    expect(summary.encounterCosts[1].billingStatus).toBe('none');
    expect(formatEncounterBillingAmount(summary.encounterCosts[1])).toBe(
      COST_DATA_UNAVAILABLE_LABEL
    );
    expect(summary.encounterCosts[1].uninvoicedItems).toHaveLength(0);
    expect(summary.grandTotal).toBeUndefined();
  });

  it('surfaces invoices on visit summary while keeping per-encounter display order', () => {
    const withInvoice = [
      encounterBundle({
        id: 'enc-inv',
        classCode: 'AMB',
        classDisplay: 'ambulatory',
        start: '2026-09-15T08:00:00+07:00',
        chargeItems: [pricedChargeItem('ci-1', 20000), pricedChargeItem('ci-2', 30000)],
        invoices: [
          {
            resourceType: 'Invoice',
            id: 'inv-1',
            status: 'issued',
            totalNet: { value: 50000, currency: 'IDR' },
            lineItem: [
              { sequence: 2, chargeItemReference: { reference: 'ChargeItem/ci-1' } },
              { sequence: 1, chargeItemReference: { reference: 'ChargeItem/ci-2' } },
            ],
          },
        ],
      }),
      encounterBundle({
        id: 'enc-dup',
        classCode: 'IMP',
        classDisplay: 'inpatient',
        start: '2026-10-01T08:00:00+07:00',
        invoices: [
          {
            resourceType: 'Invoice',
            id: 'inv-1',
            status: 'issued',
            totalNet: { value: 50000, currency: 'IDR' },
          },
          {
            resourceType: 'Invoice',
            id: 'inv-2',
            status: 'draft',
          },
        ],
      }),
    ];

    const summary = buildVisitCostSummary(withInvoice);
    const model = summary.encounterCosts[0];
    expect(summary.invoices.map((inv) => inv.id)).toEqual(['inv-1', 'inv-2']);
    expect(model.invoices).toHaveLength(1);
    expect(model.displayItems.map((item) => item.id)).toEqual(['ci-2', 'ci-1']);
    expect(model.subtotal).toBe(50000);
    expect(model.hasChargeItems).toBe(true);
    expect(model.billingStatus).toBe('invoiced');
    expect(model.uninvoicedItems).toHaveLength(0);
  });
});
