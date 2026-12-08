import {
  KEMKES_SPRI_REQUEST_CODE,
  KEMKES_TERMINOLOGY_SYSTEM,
} from '~/shared/constants/terminology';

const COMPOSITION_TITLE_BY_TYPE_CODE: Record<string, string> = {
  '97663-9': 'Resume Medis IGD',
  '75500-9': 'Resume Triage',
  '34105-7': 'Resume Medis Rawat Inap',
  '88645-7': 'Resume Medis Rawat Jalan',
  '11504-8': 'Laporan Operasi',
  '28570-0': 'Laporan Tindakan',
  '84062-9': 'Laporan Anestesi',
  '57057-2': 'Laporan Persalinan',
};

export function getCompositionDocumentTitle(
  resource:
    | {
        title?: string;
        resourceType?: string;
        type?: { coding?: Array<{ code?: string; display?: string }> };
      }
    | null
    | undefined
): string {
  const typeCode = resource?.type?.coding?.[0]?.code;
  if (typeCode && COMPOSITION_TITLE_BY_TYPE_CODE[typeCode]) {
    return COMPOSITION_TITLE_BY_TYPE_CODE[typeCode];
  }

  return (
    resource?.title || resource?.type?.coding?.[0]?.display || resource?.resourceType || 'Dokumen'
  );
}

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

function isSuratPerintahRawatInap(
  serviceRequest:
    | {
        code?: { coding?: Array<{ code?: string; system?: string }> };
      }
    | null
    | undefined
): boolean {
  return (serviceRequest?.code?.coding ?? []).some(
    (coding) =>
      coding.system === KEMKES_TERMINOLOGY_SYSTEM && coding.code === KEMKES_SPRI_REQUEST_CODE
  );
}

export function getDocumentDate(
  resource:
    | {
        resourceType?: string;
        date?: string;
        authoredOn?: string;
        issued?: string;
        effectiveDateTime?: string;
      }
    | null
    | undefined
): string | undefined {
  if (!resource?.resourceType) {
    return undefined;
  }

  switch (resource.resourceType) {
    case 'Composition':
    case 'DocumentReference':
      return resource.date || undefined;
    case 'ServiceRequest':
      return resource.authoredOn || undefined;
    case 'DiagnosticReport':
      return resource.issued || resource.effectiveDateTime || undefined;
    default:
      return undefined;
  }
}

export function getDocumentTitle(
  resource:
    | {
        title?: string;
        resourceType?: string;
        code?: {
          text?: string;
          coding?: Array<{ code?: string; display?: string; system?: string }>;
        };
        type?: { coding?: Array<{ code?: string; display?: string }> };
      }
    | null
    | undefined
): string {
  if (!resource) {
    return 'Dokumen';
  }

  if (resource.resourceType === 'Composition') {
    return getCompositionDocumentTitle(resource);
  }

  if (resource.resourceType === 'ServiceRequest') {
    if (isSuratRencanaKontrol(resource)) {
      return 'Surat Rencana Kontrol';
    }
    if (isSuratPerintahRawatInap(resource)) {
      return 'Surat Perintah Rawat Inap';
    }
  }

  if (resource.resourceType === 'DocumentReference') {
    const typeCodings = Array.isArray(resource.type?.coding) ? resource.type.coding : [];
    const isPrescription = typeCodings.some(
      (c: any) => c.code === '57833-6' || (c.display || '').toLowerCase().includes('prescription')
    );
    if (isPrescription) {
      return 'E-Resep';
    }
    return (
      (resource as any).description ||
      resource.title ||
      resource.type?.coding?.[0]?.display ||
      'Dokumen'
    );
  }

  return (
    resource.title ||
    resource.code?.text ||
    resource.code?.coding?.[0]?.display ||
    resource.type?.coding?.[0]?.display ||
    resource.resourceType ||
    'Dokumen'
  );
}

export function getCompositionTypeCoding(
  resource:
    | {
        type?: { coding?: Array<{ code?: string; display?: string; system?: string }> };
      }
    | null
    | undefined
): { code?: string; display?: string; system?: string } {
  return resource?.type?.coding?.[0] ?? {};
}
