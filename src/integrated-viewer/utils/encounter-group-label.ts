import { getActiveLocale } from '~/shared/locale';

import { getResourcesByType, getCodeableConceptDisplay } from './fhir-helpers';

function mapEncounterClass(encClass: string): string {
  const normalized = encClass.trim().toUpperCase();
  if (normalized.includes('EMER') || normalized.includes('GAWAT DARURAT')) {
    return 'Gawat Darurat';
  }
  if (
    normalized.includes('IMP') ||
    normalized.includes('INPATIENT') ||
    normalized.includes('RAWAT INAP')
  ) {
    return 'Rawat Inap';
  }
  if (
    normalized.includes('AMB') ||
    normalized.includes('AMBULATORY') ||
    normalized.includes('RAWAT JALAN')
  ) {
    return 'Rawat Jalan';
  }
  if (
    normalized.includes('OBSENC') ||
    normalized.includes('OBSERVATION') ||
    normalized.includes('OBSERVASI')
  ) {
    return 'Observasi';
  }
  return encClass;
}

export function getEncounterResourceFromBundle(bundle: unknown): Record<string, unknown> | null {
  if (!bundle || typeof bundle !== 'object') {
    return null;
  }

  const bundleObj = bundle as { entry?: unknown[] };
  const bundleEntries = Array.isArray(bundleObj.entry) ? bundleObj.entry : [];
  const entries = bundleEntries.map((entry) => {
    const e = entry as { resource?: Record<string, unknown> };
    return e.resource ?? (entry as Record<string, unknown>);
  });

  const encounterResource = entries.find(
    (resource) => resource && resource.resourceType === 'Encounter'
  );

  if (encounterResource) {
    return encounterResource;
  }

  const encounters = getResourcesByType(bundle, 'Encounter');
  return (encounters[0] as Record<string, unknown> | undefined) ?? null;
}

export function getEncounterPeriodStart(bundle: unknown): string | undefined {
  const encounter = getEncounterResourceFromBundle(bundle);
  const period = encounter?.period as { start?: string } | undefined;
  return period?.start;
}

export function buildEncounterGroupLabel(bundle: unknown): string {
  const encounter = getEncounterResourceFromBundle(bundle);
  if (!encounter) {
    return 'Kunjungan';
  }

  const rawEncClass = getCodeableConceptDisplay(encounter.class, 'Encounter');
  const encClass = mapEncounterClass(rawEncClass);

  const period = encounter.period as { start?: string } | undefined;
  const encDate = period?.start
    ? new Date(period.start).toLocaleDateString(getActiveLocale(), {
        day: 'numeric',
        month: 'short',
      })
    : '';

  return `${encClass}${encDate ? ` (${encDate})` : ''}`;
}

export function sortEncounterBundles<T>(bundles: T[]): T[] {
  return [...bundles].sort((a, b) => {
    const dateA = getEncounterPeriodStart(a);
    const dateB = getEncounterPeriodStart(b);
    const timeA = dateA ? new Date(dateA).getTime() : 0;
    const timeB = dateB ? new Date(dateB).getTime() : 0;
    return timeB - timeA;
  });
}
