import { parseReference } from './soap-mapper';
import { isEnteredInError, lookupRefResource } from './fhir-helpers';

const CHAIN_TYPES = new Set([
  'MedicationRequest',
  'MedicationDispense',
  'MedicationAdministration',
]);

export type MedicationRow = {
  key: string;
  /** Resource yang dipakai untuk nama dan tanggal baris. */
  source: any;
  request?: any;
  statement?: any;
  dispenses: any[];
  administrations: any[];
  /** QuestionnaireResponse kajian yang ditempelkan oleh groupResourcesBySOAP. */
  questionnaires: any[];
  complete: boolean;
  date: string | null;
};

function requestIdsOf(resource: any): string[] {
  if (resource.resourceType === 'MedicationRequest') return resource.id ? [resource.id] : [];
  const refs =
    resource.resourceType === 'MedicationDispense'
      ? [resource.authorizingPrescription].flat()
      : [resource.request];
  return refs
    .map(parseReference)
    .filter((p) => p?.type === 'MedicationRequest')
    .map((p) => p!.id);
}

function dateOf(resource: any): string | null {
  return (
    resource.authoredOn ||
    resource.effectiveDateTime ||
    resource.effectivePeriod?.start ||
    resource.dateAsserted ||
    resource.whenHandedOver ||
    null
  );
}

/**
 * Baris tabel obat di resume medis. `requireAdministration` = Obat Saat Kunjungan (lengkap bila
 * ada Request + Administration, Dispense opsional). Selain itu Obat Pulang (lengkap bila ada
 * Request + Dispense, Administration tidak ditampilkan). Obat yang belum lengkap tetap muncul.
 * Resource non-obat dikembalikan di `others`.
 */
export function buildResumeMedications(
  sectionResources: any[],
  allResources: any[],
  { requireAdministration }: { requireAdministration: boolean }
): { rows: MedicationRow[]; others: any[] } {
  const usable = allResources.filter((r) => r && !isEnteredInError(r));
  const linkedTo = (type: string, requestId: string) =>
    usable.filter((r) => r.resourceType === type && requestIdsOf(r).includes(requestId));

  const rows: MedicationRow[] = [];
  const others: any[] = [];
  const requested = new Map<string, any>();

  const questionnairesOf = (resource: any): any[] =>
    resource.__relatedMedicationResources?.questionnaires ?? [];

  const addRow = (row: Omit<MedicationRow, 'key' | 'date'>) =>
    rows.push({
      ...row,
      key: `${row.source.resourceType}/${row.source.id ?? rows.length}`,
      date: dateOf(row.source),
    });

  sectionResources.forEach((resource) => {
    if (isEnteredInError(resource)) return;
    const type = resource.resourceType;
    if (type === 'MedicationStatement') {
      addRow({
        source: resource,
        statement: resource,
        dispenses: [],
        administrations: [],
        questionnaires: [],
        complete: true,
      });
    } else if (!CHAIN_TYPES.has(type)) {
      others.push(resource);
    } else {
      const ids = requestIdsOf(resource);
      if (ids.length === 0) {
        addRow({
          source: resource,
          questionnaires: questionnairesOf(resource),
          dispenses: type === 'MedicationDispense' ? [resource] : [],
          administrations:
            type === 'MedicationAdministration' && requireAdministration ? [resource] : [],
          complete: false,
        });
      }
      ids.forEach((id) => {
        if (!requested.has(id)) requested.set(id, resource);
      });
    }
  });

  requested.forEach((sectionResource, id) => {
    const request = usable.find((r) => r.resourceType === 'MedicationRequest' && r.id === id);
    const dispenses = linkedTo('MedicationDispense', id);
    const administrations = requireAdministration ? linkedTo('MedicationAdministration', id) : [];
    const required = requireAdministration ? administrations : dispenses;
    addRow({
      source: request ?? sectionResource,
      request,
      dispenses,
      administrations,
      questionnaires: questionnairesOf(sectionResource),
      complete: Boolean(request) && required.length > 0,
    });
  });

  const time = (row: MedicationRow) => (row.date ? new Date(row.date).getTime() : 0);
  rows.sort((a, b) => time(b) - time(a));

  return { rows, others };
}

/** Nama, kode (KFA), dan bentuk sediaan dari Medication contained, referensi, atau concept. */
export function describeMedication(resource: any, everything: any) {
  const ref: string | undefined = resource.medicationReference?.reference;
  let medication: any = null;
  if (ref?.startsWith('#')) {
    medication = resource.contained?.find((c: any) => c?.id === ref.slice(1));
  } else if (ref) {
    medication = lookupRefResource(ref, everything);
  }

  const concept = resource.medicationCodeableConcept ?? medication?.code;
  const coding = concept?.coding?.[0];

  return {
    name:
      coding?.display ||
      concept?.text ||
      resource.medicationReference?.display ||
      coding?.code ||
      'Unknown',
    code: (coding?.code as string | undefined) ?? null,
    form: (medication?.form?.coding?.[0]?.display || medication?.form?.text || null) as
      string | null,
  };
}
