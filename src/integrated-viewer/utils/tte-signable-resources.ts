import type { TteSigningCartSyncItemInput } from '~/shared/types/tte-signing-task';

import {
  KEMKES_SPRI_REQUEST_CODE,
  KEMKES_TERMINOLOGY_SYSTEM,
} from '~/shared/constants/terminology';

import { isPrescriptionDocumentReference } from './soap-mapper';
import { getDocumentDate, getDocumentTitle } from './composition-type-labels';
import {
  getResourcesByType,
  isEmergencyEncounter,
  isInpatientEncounter,
  getResourcesByTypeAndCode,
} from './fhir-helpers';
import {
  findProvenanceForResource,
  pickSigningProvenanceMatch,
  getProvenanceSignerDisplay,
  resolveTteProvenanceVerdict,
  getResourceAuthorOrRequesterDisplay,
} from './provenance-helpers';

const SIGNABLE_STATUSES: Record<string, readonly string[]> = {
  Composition: ['final', 'amended'],
  ServiceRequest: ['active', 'completed'],
  DocumentReference: ['current'],
  DiagnosticReport: ['final', 'amended'],
};

function isSuratRencanaKontrol(
  serviceRequest:
    | {
        code?: { coding?: Array<{ code?: string }>; text?: string };
      }
    | null
    | undefined
): boolean {
  const code = serviceRequest?.code?.coding?.[0]?.code;
  const text = (serviceRequest?.code?.text ?? '').toLowerCase();
  return code === '185389009' || text.includes('kontrol');
}

/**
 * Resources that render DocumentTteSection on the EMR monitoring page.
 * Mirrors ResumeCards, SPRICards, and Surat Rencana Kontrol in ServiceRequestRenderer.
 */
export function getDisplayedTteTargetResources(bundle: unknown): any[] {
  const targets: any[] = [];
  const seen = new Set<string>();

  const addResource = (resource: any) => {
    if (!resource?.id || !resource?.resourceType) {
      return;
    }

    const key = `${resource.resourceType}/${resource.id}`;
    if (seen.has(key)) {
      return;
    }

    seen.add(key);
    targets.push(resource);
  };

  for (const composition of getResourcesByType(bundle, 'Composition')) {
    addResource(composition);
  }

  const encounters = getResourcesByType(bundle, 'Encounter');
  const encounter = encounters[0];
  if (encounter && (isInpatientEncounter(encounter) || isEmergencyEncounter(encounter))) {
    for (const spri of getResourcesByTypeAndCode(
      bundle,
      'ServiceRequest',
      KEMKES_SPRI_REQUEST_CODE,
      KEMKES_TERMINOLOGY_SYSTEM
    )) {
      addResource(spri);
    }
  }

  for (const serviceRequest of getResourcesByType(bundle, 'ServiceRequest')) {
    if (isSuratRencanaKontrol(serviceRequest)) {
      addResource(serviceRequest);
    }
  }

  for (const report of getResourcesByType(bundle, 'DiagnosticReport')) {
    const categories = report.category || [];
    const hasValidCategory = categories.some((cat: any) =>
      cat.coding?.some(
        (coding: any) => coding.system === 'http://terminology.hl7.org/CodeSystem/v2-0074'
      )
    );
    if (hasValidCategory) {
      addResource(report);
    }
  }

  for (const docRef of getResourcesByType(bundle, 'DocumentReference')) {
    if (isPrescriptionDocumentReference(docRef)) {
      addResource(docRef);
    }
  }

  return targets;
}

export function isSignableTteResource(
  resource:
    | {
        resourceType?: string;
        status?: string;
      }
    | null
    | undefined
): boolean {
  if (!resource?.resourceType || !resource.status) {
    return false;
  }

  const allowedStatuses = SIGNABLE_STATUSES[resource.resourceType];
  if (!allowedStatuses) {
    return false;
  }

  if (resource.resourceType === 'Composition' && resource.status === 'entered-in-error') {
    return false;
  }

  return allowedStatuses.includes(resource.status);
}

export function collectSignableTteResources(
  bundle: unknown,
  encounterId: string,
  includeDiagnostics: boolean = true
): TteSigningCartSyncItemInput[] {
  const items: TteSigningCartSyncItemInput[] = [];

  for (const resource of getDisplayedTteTargetResources(bundle)) {
    if (!isSignableTteResource(resource)) {
      continue;
    }

    const encounterRef = resource.encounter?.reference;
    if (encounterRef && encounterId && encounterRef !== `Encounter/${encounterId}`) {
      continue;
    }

    const resourceType = resource.resourceType as string;
    if (resourceType === 'DiagnosticReport' && !includeDiagnostics) {
      continue;
    }
    const resourceId = resource.id as string | undefined;
    if (!resourceId) {
      continue;
    }

    const targetReference = `${resourceType}/${resourceId}`;
    const provenanceResources = findProvenanceForResource(resource, bundle);
    const hasProvenance = provenanceResources.length > 0;
    const verdict = resolveTteProvenanceVerdict(resource, provenanceResources);
    const signed = verdict.kind === 'signed';
    const contentChanged = verdict.kind === 'signed' ? verdict.contentChanged : false;
    const activeProvenance = pickSigningProvenanceMatch(provenanceResources);
    const provenanceId = hasProvenance
      ? ((activeProvenance?.id as string | undefined) ?? null)
      : null;

    items.push({
      provenanceId,
      targetReference,
      resourceType,
      resourceId,
      encounterId,
      documentTitle: getDocumentTitle(resource),
      resourceDate: getDocumentDate(resource),
      signerDisplay: hasProvenance
        ? (getProvenanceSignerDisplay(activeProvenance, resource, bundle) ?? undefined)
        : (getResourceAuthorOrRequesterDisplay(resource, bundle) ?? undefined),
      signed,
      contentChanged,
    });
  }

  return items;
}
