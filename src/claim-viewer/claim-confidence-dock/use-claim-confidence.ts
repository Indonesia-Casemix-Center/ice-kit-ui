import type { ClaimDetail } from '~/shared/types/claim';
import type { EncounterEverythingBundle } from '~/integrated-viewer/hooks/use-encounter-data';

import { useMemo } from 'react';

import { getActiveLocale } from '~/shared/locale';
import { useOptionalIceKit } from '~/provider/ice-kit-provider';
import {
  KEMKES_SPRI_REQUEST_CODE,
  KEMKES_TERMINOLOGY_SYSTEM,
} from '~/shared/constants/terminology';
import {
  entriesFrom,
  getResourcesByType,
  isInpatientEncounter,
  isEmergencyEncounter,
} from '~/integrated-viewer/utils/fhir-helpers';

export type DimensionStatus = 'ok' | 'warn' | 'fail' | 'na';

export type ConfidenceDimension = {
  id: string;
  label: string;
  category: string;
  numerator: number;
  denominator: number;
  percentage: number;
  status: DimensionStatus;
  summary: string;
  details?: string[];
  isOptional?: boolean;
};

export type ConfidenceEvaluationResult = {
  overallPercentage: number;
  overallPassed: number;
  overallTotal: number;
  overallStatus: 'success' | 'warning' | 'error';
  diagnosisFull: boolean;
  dimensions: ConfidenceDimension[];
};

/**
 * Formats ICD-10 code with standard dot notation if missing (e.g. "N939" -> "N93.9", "I693" -> "I69.3").
 * Preserves codes that already have dots or custom formats.
 */
export function formatIcd10Code(code?: string | null): string {
  if (!code) return '';
  const trimmed = code.trim();
  if (trimmed.includes('.')) return trimmed.toUpperCase();
  if (/^[A-Z][0-9]{2}[0-9A-Z]+$/i.test(trimmed)) {
    return `${trimmed.substring(0, 3)}.${trimmed.substring(3)}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

/**
 * Formats ICD-9-CM procedure code with standard dot notation if missing (e.g. "9904" -> "99.04").
 * Preserves codes that already have dots.
 */
export function formatIcd9Code(code?: string | null): string {
  if (!code) return '';
  const trimmed = code.trim();
  if (trimmed.includes('.')) return trimmed;
  if (/^[0-9]{3,4}$/.test(trimmed)) {
    return `${trimmed.substring(0, 2)}.${trimmed.substring(2)}`;
  }
  return trimmed;
}

/**
 * Normalizes code string for comparison (removes dot, spaces, uppercase).
 * e.g., "A09.0" -> "A090", "99.04" -> "9904"
 */
export function normalizeCode(code?: string | null): string {
  if (!code) return '';
  return code
    .toString()
    .replace(/[\s.-]/g, '')
    .toUpperCase();
}

/**
 * Parses numeric string or number into safe number
 */
function parseNum(val?: string | number | null): number {
  if (val == null) return 0;
  const cleaned = typeof val === 'string' ? val.replace(/[^0-9.-]/g, '') : val;
  const num = Number(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

type ClaimConfidenceContext = {
  claimDetail: ClaimDetail;
  allResources: any[];
  encounterEverythings: EncounterEverythingBundle[];
  encounters: any[];
  conditions: any[];
  procedures: any[];
  chargeItems: any[];
  serviceRequests: any[];
  specimens: any[];
  observations: any[];
  diagnosticReports: any[];
  imagingStudies: any[];
  medicationRequests: any[];
  medicationDispenses: any[];
  deviceRequests: any[];
  devices: any[];
  compositions: any[];
};

// Dimensi 1: Kelas Hak, LOS, Tanggal vs Encounter Period & Class
function evaluateDimension1(
  { claimDetail, encounters }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const isOutpatient =
    claimDetail.ptd === '2' ||
    claimDetail.kelas_rawat === '0' ||
    (encounters.length > 0 && encounters.every((enc) => !isInpatientEncounter(enc)));

  let matched = 0;
  const details: string[] = [];

  // 1. Tanggal Masuk & Keluar / Tanggal Layanan
  const claimAdm = claimDetail.admission_date ? claimDetail.admission_date.substring(0, 10) : '';
  const claimDis = claimDetail.discharge_date ? claimDetail.discharge_date.substring(0, 10) : '';

  let admMatched = false;
  let disMatched = false;

  encounters.forEach((enc) => {
    const start = enc.period?.start ? enc.period.start.substring(0, 10) : '';
    const end = enc.period?.end ? enc.period.end.substring(0, 10) : '';
    if (claimAdm && start && claimAdm === start) admMatched = true;
    if (claimDis && end && claimDis === end) disMatched = true;
  });

  if (isOutpatient) {
    // Rawat Jalan: Tidak ada Kelas Hak & LOS, hanya evaluasi kesesuaian tanggal layanan
    const totalChecks = 1;
    if (claimAdm || claimDis) {
      if ((claimAdm && admMatched) || (claimDis && disMatched)) {
        matched += 1;
        details.push(`Tanggal pelayanan (${claimAdm || claimDis}) sesuai dengan tanggal Encounter`);
      } else {
        details.push(
          `Tanggal pelayanan (${claimAdm || claimDis}) tidak cocok dengan Encounter period`
        );
      }
    } else {
      matched += 1;
      details.push('Tanggal pelayanan terkonfirmasi');
    }

    const pct = Math.round((matched / totalChecks) * 100);
    dimensions.push({
      id: 'encounter_period_class',
      label: 'Tanggal Perawatan (Rawat Jalan)',
      category: 'Administrasi',
      numerator: matched,
      denominator: totalChecks,
      percentage: pct,
      status: pct >= 80 ? 'ok' : pct >= 50 ? 'warn' : 'fail',
      summary:
        matched === 1
          ? 'Kesesuaian tanggal kunjungan rawat jalan terpenuhi'
          : 'Tanggal kunjungan rawat jalan belum sesuai',
      details,
    });
  } else {
    // Rawat Inap: Evaluasi Tanggal, LOS, dan Kelas Hak (3 checks)
    const totalChecks = 3;

    if (claimAdm && claimDis) {
      if (admMatched && disMatched) {
        matched += 1;
        details.push(`Tanggal masuk (${claimAdm}) & keluar (${claimDis}) sesuai`);
      } else if (admMatched || disMatched) {
        matched += 0.5;
        details.push(
          `Sebagian tanggal cocok: Masuk (${admMatched ? '✓' : '✗'}), Keluar (${disMatched ? '✓' : '✗'})`
        );
      } else {
        details.push(`Tanggal (${claimAdm} s/d ${claimDis}) tidak cocok dengan Encounter period`);
      }
    } else {
      matched += 1;
    }

    // 2. LOS (Length of Stay)
    const claimLos = parseNum(claimDetail.los);
    if (claimLos > 0) {
      let maxDays = 0;
      encounters.forEach((enc) => {
        if (enc.period?.start && enc.period?.end) {
          const s = new Date(enc.period.start).getTime();
          const e = new Date(enc.period.end).getTime();
          if (!Number.isNaN(s) && !Number.isNaN(e)) {
            const diffDays = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
            if (diffDays > maxDays) maxDays = diffDays;
          }
        }
      });
      if (Math.abs(maxDays - claimLos) <= 1 || maxDays === claimLos) {
        matched += 1;
        details.push(`LOS sesuai: Klaim ${claimLos} hari, Encounter ~${maxDays} hari`);
      } else {
        details.push(`LOS selisih: Klaim ${claimLos} hari, Encounter ~${maxDays} hari`);
      }
    } else {
      matched += 1;
    }

    // 3. Kelas Rawat
    const claimKelas = (claimDetail.kelas_rawat || '').toLowerCase();
    let classMatched = false;
    if (claimKelas) {
      const hasInpatientEnc = encounters.some((enc) => {
        const classCode = enc.class?.code?.toLowerCase() || '';
        const classDisplay = enc.class?.display?.toLowerCase() || '';
        return (
          classCode.includes('imp') ||
          classDisplay.includes('inpatient') ||
          classDisplay.includes('inap')
        );
      });
      const hasOutpatientEnc = encounters.some((enc) => {
        const classCode = enc.class?.code?.toLowerCase() || '';
        const classDisplay = enc.class?.display?.toLowerCase() || '';
        return (
          classCode.includes('amb') ||
          classDisplay.includes('outpatient') ||
          classDisplay.includes('jalan')
        );
      });

      if (claimKelas === '1' || claimKelas === '2' || claimKelas === '3') {
        if (hasInpatientEnc) classMatched = true;
      } else if (hasOutpatientEnc || encounters.length > 0) {
        classMatched = true;
      }

      if (classMatched) {
        matched += 1;
        details.push(`Kesesuaian kelas perawatan terverifikasi (Kelas ${claimDetail.kelas_rawat})`);
      } else {
        details.push(
          `Kelas perawatan ${claimDetail.kelas_rawat} tidak teridentifikasi di Encounter class`
        );
      }
    } else {
      matched += 1;
    }

    const roundedMatched = Math.min(totalChecks, Math.round(matched));
    const pct = Math.round((matched / totalChecks) * 100);
    dimensions.push({
      id: 'encounter_period_class',
      label: 'Kelas Hak, LOS & Tanggal Perawatan',
      category: 'Administrasi',
      numerator: roundedMatched,
      denominator: totalChecks,
      percentage: pct,
      status: pct >= 80 ? 'ok' : pct >= 50 ? 'warn' : 'fail',
      summary: `${roundedMatched}/${totalChecks} kesesuaian periode & kelas rawat terpenuhi`,
      details,
    });
  }
}

// Dimensi 2: Kode Diagnosis Klaim vs Kode Condition di Assessment / Discharge Dx
function evaluateDimension2(
  { claimDetail, encounters, conditions }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  type DiagEntry = {
    formatted: string;
    normalized: string;
    display?: string;
  };

  const claimDiagEntries: DiagEntry[] = [];
  if (Array.isArray(claimDetail.diaglist_expanded) && claimDetail.diaglist_expanded.length > 0) {
    claimDetail.diaglist_expanded.forEach((d) => {
      if (d.code) {
        claimDiagEntries.push({
          formatted: formatIcd10Code(d.code),
          normalized: normalizeCode(d.code),
          display: d.display,
        });
      }
    });
  } else if (claimDetail.diaglist) {
    claimDetail.diaglist
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((c) => {
        claimDiagEntries.push({
          formatted: formatIcd10Code(c),
          normalized: normalizeCode(c),
        });
      });
  }

  const fhirConditionCodes = new Set<string>();
  conditions.forEach((c) => {
    if (Array.isArray(c.code?.coding)) {
      c.code.coding.forEach((coding: any) => {
        if (coding.code) {
          fhirConditionCodes.add(normalizeCode(coding.code));
        }
      });
    }
  });

  encounters.forEach((enc) => {
    if (Array.isArray(enc.diagnosis)) {
      enc.diagnosis.forEach((d: any) => {
        if (d.condition?.display) {
          const match = d.condition.display.match(/([A-Z][0-9]{2}(\.[0-9]+)?)/i);
          if (match) fhirConditionCodes.add(normalizeCode(match[1]));
        }
      });
    }
  });

  const totalExpected = Math.max(1, claimDiagEntries.length);
  let matchedCount = 0;
  const matchedList: string[] = [];
  const missingList: string[] = [];

  claimDiagEntries.forEach((entry) => {
    const exact = fhirConditionCodes.has(entry.normalized);
    const prefixMatch = Array.from(fhirConditionCodes).some(
      (fc) =>
        fc.startsWith(entry.normalized.substring(0, 3)) ||
        entry.normalized.startsWith(fc.substring(0, 3))
    );

    if (exact || prefixMatch) {
      matchedCount++;
      matchedList.push(entry.formatted);
    } else {
      missingList.push(entry.formatted);
    }
  });

  const pct =
    claimDiagEntries.length > 0 ? Math.round((matchedCount / claimDiagEntries.length) * 100) : 100;
  const details: string[] = [];
  if (matchedList.length > 0) details.push(`Cocok: ${matchedList.join(', ')}`);
  if (missingList.length > 0)
    details.push(`Belum tertera di Condition FHIR: ${missingList.join(', ')}`);

  dimensions.push({
    id: 'diagnosis_matching',
    label: 'Kode Diagnosis Klaim vs Condition FHIR',
    category: 'Medis',
    numerator: matchedCount,
    denominator: totalExpected,
    percentage: pct,
    status: pct === 100 ? 'ok' : pct >= 50 ? 'warn' : 'fail',
    summary: `${matchedCount}/${totalExpected} kode diagnosis klaim terkonfirmasi di rekam medis`,
    details,
  });
}

// Dimensi 3: Kode Prosedur pada Klaim vs Procedure / Plan
function evaluateDimension3(
  { claimDetail, procedures, serviceRequests }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  type ProcEntry = {
    formatted: string;
    normalized: string;
    display?: string;
  };

  const claimProcEntries: ProcEntry[] = [];
  if (Array.isArray(claimDetail.proclist_expanded) && claimDetail.proclist_expanded.length > 0) {
    claimDetail.proclist_expanded.forEach((p) => {
      if (p.code) {
        claimProcEntries.push({
          formatted: formatIcd9Code(p.code),
          normalized: normalizeCode(p.code),
          display: p.display,
        });
      }
    });
  } else if (claimDetail.proclist) {
    claimDetail.proclist
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((c) => {
        claimProcEntries.push({
          formatted: formatIcd9Code(c),
          normalized: normalizeCode(c),
        });
      });
  }

  const fhirProcCodes = new Set<string>();
  procedures.forEach((p) => {
    if (Array.isArray(p.code?.coding)) {
      p.code.coding.forEach((coding: any) => {
        if (coding.code) fhirProcCodes.add(normalizeCode(coding.code));
      });
    }
  });

  serviceRequests.forEach((sr) => {
    if (Array.isArray(sr.code?.coding)) {
      sr.code.coding.forEach((coding: any) => {
        if (coding.code) fhirProcCodes.add(normalizeCode(coding.code));
      });
    }
  });

  const totalProcs = claimProcEntries.length;
  let matchedProcs = 0;
  const matchedList: string[] = [];
  const missingList: string[] = [];

  if (totalProcs === 0) {
    dimensions.push({
      id: 'procedure_matching',
      label: 'Kode Prosedur Klaim vs Tindakan FHIR',
      category: 'Medis',
      numerator: 1,
      denominator: 1,
      percentage: 100,
      status: 'ok',
      summary: 'Klaim tidak memiliki kode prosedur (perawatan non-operatif / umum)',
      details: ['Tidak ada kode ICD-9-CM yang ditagihkan'],
    });
  } else {
    claimProcEntries.forEach((entry) => {
      const exact = fhirProcCodes.has(entry.normalized);
      const prefixMatch = Array.from(fhirProcCodes).some(
        (fc) =>
          fc.startsWith(entry.normalized.substring(0, 2)) ||
          entry.normalized.startsWith(fc.substring(0, 2))
      );
      if (exact || prefixMatch) {
        matchedProcs++;
        matchedList.push(entry.formatted);
      } else {
        missingList.push(entry.formatted);
      }
    });

    const pct = Math.round((matchedProcs / totalProcs) * 100);
    const details: string[] = [];
    if (matchedList.length > 0) details.push(`Cocok: ${matchedList.join(', ')}`);
    if (missingList.length > 0)
      details.push(`Belum tercatat di Procedure FHIR: ${missingList.join(', ')}`);

    dimensions.push({
      id: 'procedure_matching',
      label: 'Kode Prosedur Klaim vs Tindakan FHIR',
      category: 'Medis',
      numerator: matchedProcs,
      denominator: totalProcs,
      percentage: pct,
      status: pct >= 80 ? 'ok' : pct >= 50 ? 'warn' : 'fail',
      summary: `${matchedProcs}/${totalProcs} prosedur ICD-9-CM klaim tercatat di FHIR`,
      details,
    });
  }
}

// Dimensi 4: Total Klaim RS (18 Billing Group) vs ChargeItem
function evaluateDimension4(
  { claimDetail, chargeItems }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const billing = claimDetail.c2?.billing_group || ({} as any);
  const sumBilling =
    parseNum(billing.procedure_amt) +
    parseNum(billing.surgical_amt) +
    parseNum(billing.consul_amt) +
    parseNum(billing.expert_amt) +
    parseNum(billing.nursing_amt) +
    parseNum(billing.ancillary_amt) +
    parseNum(billing.blood_amt) +
    parseNum(billing.laboratory_amt) +
    parseNum(billing.radiology_amt) +
    parseNum(billing.rehab_amt) +
    parseNum(billing.room_amt) +
    parseNum(billing.intensive_amt) +
    parseNum(billing.drug_amt) +
    parseNum(billing.device_amt) +
    parseNum(billing.consumable_amt) +
    parseNum(billing.device_rent_amt) +
    parseNum(billing.drug_chronic_amt) +
    parseNum(billing.drug_chemo_amt);

  const tarifRs = parseNum(claimDetail.tarif_rs) || sumBilling;
  const ciCount = chargeItems.length;

  let passed = false;
  const details: string[] = [];

  if (tarifRs === 0) {
    passed = true;
    details.push('Tidak ada tarif RS yang ditagihkan');
  } else if (ciCount > 0) {
    passed = true;
    details.push(`Ditemukan ${ciCount} resource ChargeItem di Encounter FHIR`);
    details.push(`Total billing RS pada klaim: Rp ${tarifRs.toLocaleString(getActiveLocale())}`);
  } else {
    passed = false;
    details.push(
      `Klaim menagihkan Rp ${tarifRs.toLocaleString(getActiveLocale())}, namun tidak ada ChargeItem di FHIR`
    );
  }

  dimensions.push({
    id: 'billing_total_chargeitem',
    label: 'Billing Group Klaim vs ChargeItem FHIR',
    category: 'Keuangan',
    numerator: passed ? 1 : 0,
    denominator: 1,
    percentage: passed ? 100 : 0,
    status: passed ? 'ok' : 'fail',
    summary: passed
      ? `Tersedia ${ciCount} ChargeItem untuk total tagihan Rp ${tarifRs.toLocaleString(getActiveLocale())}`
      : 'ChargeItem tidak ditemukan di rekam medis FHIR',
    details,
  });
}

// Dimensi 5: Billing Lab vs Kelengkapan Laboratorium
function evaluateDimension5(
  {
    claimDetail,
    serviceRequests,
    specimens,
    observations,
    diagnosticReports,
  }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const billing = claimDetail.c2?.billing_group || ({} as any);
  const labAmt = parseNum(billing.laboratory_amt);

  if (labAmt <= 0) {
    dimensions.push({
      id: 'billing_lab_completeness',
      label: 'Billing Lab vs Kelengkapan Lab (4 Elemen)',
      category: 'Penunjang',
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: 'na',
      summary: 'Klaim tidak menagihkan biaya laboratorium (N/A)',
      details: ['Tidak ada tarif lab pada 18 billing group klaim'],
    });
  } else {
    const hasSr =
      serviceRequests.some((sr) => {
        const cat = JSON.stringify(sr.category || sr.code || '').toLowerCase();
        return cat.includes('lab') || cat.includes('kptl') || cat.includes('108-');
      }) || serviceRequests.length > 0;

    const hasSpecimen = specimens.length > 0;

    const hasObs =
      observations.some((obs) => {
        const cat = JSON.stringify(obs.category || '').toLowerCase();
        return cat.includes('laboratory') || cat.includes('exam') || cat.includes('lab');
      }) || observations.length > 0;

    const hasReport =
      diagnosticReports.some((dr) => {
        const cat = JSON.stringify(dr.category || '').toLowerCase();
        return cat.includes('lab') || cat.includes('mb') || cat.includes('ch');
      }) || diagnosticReports.length > 0;

    const checks = [
      { name: 'ServiceRequest Lab', ok: hasSr },
      { name: 'Specimen', ok: hasSpecimen },
      { name: 'Observation Lab', ok: hasObs },
      { name: 'DiagnosticReport Lab', ok: hasReport },
    ];

    const num = checks.filter((c) => c.ok).length;
    const pct = Math.round((num / 4) * 100);
    const details = checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.name}`);

    dimensions.push({
      id: 'billing_lab_completeness',
      label: 'Billing Lab vs Kelengkapan Lab (4 Elemen)',
      category: 'Penunjang',
      numerator: num,
      denominator: 4,
      percentage: pct,
      status: pct >= 75 ? 'ok' : pct >= 50 ? 'warn' : 'fail',
      summary: `${num}/4 elemen kelengkapan laboratorium terpenuhi (Tagihan: Rp ${labAmt.toLocaleString(getActiveLocale())})`,
      details,
    });
  }
}

// Dimensi 6: Billing Radiologi vs Kelengkapan Radiologi
function evaluateDimension6(
  {
    claimDetail,
    serviceRequests,
    observations,
    diagnosticReports,
    imagingStudies,
  }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const billing = claimDetail.c2?.billing_group || ({} as any);
  const radAmt = parseNum(billing.radiology_amt);

  if (radAmt <= 0) {
    dimensions.push({
      id: 'billing_rad_completeness',
      label: 'Billing Radiologi vs Kelengkapan Radiologi (4 Elemen)',
      category: 'Penunjang',
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: 'na',
      summary: 'Klaim tidak menagihkan biaya radiologi (N/A)',
      details: ['Tidak ada tarif radiologi pada 18 billing group klaim'],
    });
  } else {
    const hasSr = serviceRequests.some((sr) => {
      const text = JSON.stringify(sr).toLowerCase();
      return (
        text.includes('rad') ||
        text.includes('x-ray') ||
        text.includes('imaging') ||
        text.includes('363679005')
      );
    });

    const hasStudy = imagingStudies.length > 0;

    const hasObs = observations.some((obs) => {
      const cat = JSON.stringify(obs.category || '').toLowerCase();
      return cat.includes('imaging') || cat.includes('rad');
    });

    const hasReport = diagnosticReports.some((dr) => {
      const cat = JSON.stringify(dr.category || '').toLowerCase();
      return cat.includes('rad') || cat.includes('imaging');
    });

    const checks = [
      { name: 'ServiceRequest Radiologi', ok: hasSr },
      { name: 'ImagingStudy', ok: hasStudy },
      { name: 'Observation Radiologi', ok: hasObs },
      { name: 'DiagnosticReport Radiologi', ok: hasReport },
    ];

    const num = checks.filter((c) => c.ok).length;
    const pct = Math.round((num / 4) * 100);
    const details = checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.name}`);

    dimensions.push({
      id: 'billing_rad_completeness',
      label: 'Billing Radiologi vs Kelengkapan Radiologi (4 Elemen)',
      category: 'Penunjang',
      numerator: num,
      denominator: 4,
      percentage: pct,
      status: pct >= 75 ? 'ok' : pct >= 50 ? 'warn' : 'fail',
      summary: `${num}/4 elemen radiologi terpenuhi (Tagihan: Rp ${radAmt.toLocaleString(getActiveLocale())})`,
      details,
    });
  }
}

// Dimensi 7: Billing Obat vs Medication Resource
function evaluateDimension7(
  { claimDetail, medicationRequests, medicationDispenses }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const billing = claimDetail.c2?.billing_group || ({} as any);
  const drugAmt =
    parseNum(billing.drug_amt) +
    parseNum(billing.drug_chronic_amt) +
    parseNum(billing.drug_chemo_amt);

  if (drugAmt <= 0) {
    dimensions.push({
      id: 'billing_drug_completeness',
      label: 'Billing Obat vs Medication Resource',
      category: 'Farmasi',
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: 'na',
      summary: 'Klaim tidak menagihkan biaya farmasi/obat (N/A)',
      details: ['Tidak ada tarif obat pada billing group klaim'],
    });
  } else {
    const hasReq = medicationRequests.length > 0;
    const hasDisp = medicationDispenses.length > 0;
    const passed = hasReq || hasDisp;
    const count = medicationRequests.length + medicationDispenses.length;

    const details: string[] = [
      `${hasReq ? '✓' : '✗'} MedicationRequest (${medicationRequests.length})`,
      `${hasDisp ? '✓' : '✗'} MedicationDispense (${medicationDispenses.length})`,
    ];

    dimensions.push({
      id: 'billing_drug_completeness',
      label: 'Billing Obat vs Medication Resource',
      category: 'Farmasi',
      numerator: passed ? 1 : 0,
      denominator: 1,
      percentage: passed ? 100 : 0,
      status: passed ? 'ok' : 'fail',
      summary: passed
        ? `Tersedia ${count} resep/dispense obat (Tagihan: Rp ${drugAmt.toLocaleString(getActiveLocale())})`
        : `Menagihkan Rp ${drugAmt.toLocaleString(getActiveLocale())} tapi tidak ada MedicationRequest/Dispense`,
      details,
    });
  }
}

// Dimensi 8: Billing Prosedur Bedah vs Laporan OK (LOINC 11504-8)
function evaluateDimension8(
  { claimDetail, compositions }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const billing = claimDetail.c2?.billing_group || ({} as any);
  const surgicalAmt = parseNum(billing.surgical_amt);

  if (surgicalAmt <= 0) {
    dimensions.push({
      id: 'billing_surgical_completeness',
      label: 'Billing Prosedur Bedah vs Laporan OK',
      category: 'Bedah & Kamar Operasi',
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: 'na',
      summary: 'Klaim tidak menagihkan prosedur bedah (N/A)',
      details: ['surgical_amt = 0 pada billing group klaim'],
    });
  } else {
    const hasSurgicalReport = compositions.some((comp) => {
      const code = comp.type?.coding?.[0]?.code || '';
      const title = (comp.title || comp.type?.coding?.[0]?.display || '').toLowerCase();
      return (
        code === '11504-8' ||
        title.includes('operasi') ||
        title.includes('bedah') ||
        title.includes('surgical')
      );
    });

    const details: string[] = [
      hasSurgicalReport
        ? '✓ Laporan Operasi (LOINC 11504-8) terlampir pada Composition EMR'
        : '✗ Laporan Operasi (LOINC 11504-8) tidak ditemukan di rekam medis',
    ];

    dimensions.push({
      id: 'billing_surgical_completeness',
      label: 'Billing Prosedur Bedah vs Laporan OK',
      category: 'Bedah & Kamar Operasi',
      numerator: hasSurgicalReport ? 1 : 0,
      denominator: 1,
      percentage: hasSurgicalReport ? 100 : 0,
      status: hasSurgicalReport ? 'ok' : 'fail',
      summary: hasSurgicalReport
        ? `Laporan operasi terverifikasi untuk tagihan bedah Rp ${surgicalAmt.toLocaleString(getActiveLocale())}`
        : `Tagihan bedah Rp ${surgicalAmt.toLocaleString(getActiveLocale())} tanpa Laporan Operasi di FHIR`,
      details,
    });
  }
}

// Dimensi 9: Billing Alkes vs DeviceRequest / Device
function evaluateDimension9(
  { claimDetail, deviceRequests, devices }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const billing = claimDetail.c2?.billing_group || ({} as any);
  const deviceAmt = parseNum(billing.device_amt) + parseNum(billing.device_rent_amt);

  if (deviceAmt <= 0) {
    dimensions.push({
      id: 'billing_device_completeness',
      label: 'Billing Alkes vs Device Resource',
      category: 'Alat Kesehatan',
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: 'na',
      summary: 'Klaim tidak menagihkan alkes / sewa alat (N/A)',
      details: ['Tidak ada tarif alkes pada billing group klaim'],
    });
  } else {
    const hasReq = deviceRequests.length > 0;
    const hasDev = devices.length > 0;
    const passed = hasReq || hasDev;
    const count = deviceRequests.length + devices.length;

    const details: string[] = [
      `${hasReq ? '✓' : '✗'} DeviceRequest (${deviceRequests.length})`,
      `${hasDev ? '✓' : '✗'} Device (${devices.length})`,
    ];

    dimensions.push({
      id: 'billing_device_completeness',
      label: 'Billing Alkes vs Device Resource',
      category: 'Alat Kesehatan',
      numerator: passed ? 1 : 0,
      denominator: 1,
      percentage: passed ? 100 : 0,
      status: passed ? 'ok' : 'fail',
      summary: passed
        ? `Tersedia ${count} resource Device untuk tagihan Rp ${deviceAmt.toLocaleString(getActiveLocale())}`
        : `Menagihkan alkes Rp ${deviceAmt.toLocaleString(getActiveLocale())} tapi tidak ada DeviceRequest/Device`,
      details,
    });
  }
}

// Dimensi 10: Kelengkapan Resume Medis di Setiap Encounter Pelayanan
function evaluateDimension10(
  { encounterEverythings, encounters, compositions }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const totalEncounterCount = Math.max(1, encounterEverythings.length || encounters.length || 1);
  let encountersWithResume = 0;
  const details: string[] = [];

  const RESUME_LOINC_CODES = ['97663-9', '34105-7', '88645-7', '75500-9'];

  const isResumeComposition = (comp: any): boolean => {
    if (!comp) return false;
    const codings = comp.type?.coding || [];
    const hasCode = codings.some((c: any) => RESUME_LOINC_CODES.includes(c.code));
    if (hasCode) return true;
    const title = (
      comp.title ||
      comp.type?.text ||
      comp.type?.coding?.[0]?.display ||
      ''
    ).toLowerCase();
    return (
      title.includes('resume') || title.includes('ringkasan') || title.includes('discharge summary')
    );
  };

  if (encounterEverythings.length > 0) {
    encounterEverythings.forEach((bundle, idx) => {
      const entries = entriesFrom(bundle);
      const encRes = entries.find((r: any) => r && r.resourceType === 'Encounter');
      const encCompositions = entries.filter((r: any) => r && r.resourceType === 'Composition');
      const resumeComp = encCompositions.find(isResumeComposition);

      const encDate = encRes?.period?.start ? encRes.period.start.substring(0, 10) : '';
      const encClassDisplay = encRes?.class?.display || encRes?.class?.code || 'Pelayanan';
      const encLabel = `Encounter #${idx + 1} (${encClassDisplay}${encDate ? ` - ${encDate}` : ''})`;

      if (resumeComp) {
        encountersWithResume++;
        const title = resumeComp.title || 'Resume Medis';
        details.push(`${encLabel}: Dokumen "${title}" ✓`);
      } else {
        details.push(`${encLabel}: Belum ada Resume Medis ✗`);
      }
    });
  } else {
    const resumeComps = compositions.filter(isResumeComposition);
    encountersWithResume = Math.min(totalEncounterCount, resumeComps.length);
    if (resumeComps.length > 0) {
      resumeComps.forEach((c) => {
        details.push(`Dokumen "${c.title || 'Resume Medis'}" terverifikasi ✓`);
      });
    } else {
      details.push('Tidak ditemukan dokumen Resume Medis pada data encounter FHIR ✗');
    }
  }

  const pct = Math.round((encountersWithResume / totalEncounterCount) * 100);
  dimensions.push({
    id: 'resume_medis_completeness',
    label: 'Kelengkapan Resume Medis Tiap Encounter',
    category: 'Dokumentasi Medis',
    numerator: encountersWithResume,
    denominator: totalEncounterCount,
    percentage: pct,
    status: pct >= 80 ? 'ok' : pct >= 50 ? 'warn' : 'fail',
    summary: `${encountersWithResume}/${totalEncounterCount} encounter pelayanan memiliki Resume Medis`,
    details,
  });
}

// Dimensi 11: SPRI (Surat Perintah Rawat Inap) untuk Pelayanan Rawat Inap
function evaluateDimension11(
  { claimDetail, encounters, serviceRequests }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[]
) {
  const isAmbulatoryOrEmergency =
    claimDetail.ptd === '2' ||
    claimDetail.kelas_rawat === '0' ||
    (encounters.length > 0 &&
      encounters.every((enc) => !isInpatientEncounter(enc) || isEmergencyEncounter(enc)));

  const isInpatient =
    !isAmbulatoryOrEmergency &&
    (claimDetail.kelas_rawat === '1' ||
      claimDetail.kelas_rawat === '2' ||
      claimDetail.kelas_rawat === '3' ||
      claimDetail.ptd === '1' ||
      encounters.some(isInpatientEncounter));

  if (!isInpatient) {
    dimensions.push({
      id: 'spri_inpatient_completeness',
      label: 'SPRI (Surat Perintah Rawat Inap)',
      category: 'Administrasi Rawat Inap',
      numerator: 0,
      denominator: 0,
      percentage: 100,
      status: 'na',
      summary: 'Pelayanan Rawat Jalan / IGD (SPRI tidak diwajibkan / N/A)',
      details: ['SPRI hanya diwajibkan untuk pelayanan Rawat Inap (bukan Ambulatory/IGD)'],
    });
  } else {
    const spriSr = serviceRequests.find((sr) => {
      const codings = sr.code?.coding || [];
      const hasSpriCoding = codings.some(
        (c: any) =>
          (c.system === KEMKES_TERMINOLOGY_SYSTEM && c.code === KEMKES_SPRI_REQUEST_CODE) ||
          (c.code || '').toLowerCase() === 'spri'
      );
      if (hasSpriCoding) return true;
      const text = (sr.code?.text || '').toLowerCase();
      return text.includes('spri') || text.includes('surat perintah rawat inap');
    });

    const passed = Boolean(spriSr);
    dimensions.push({
      id: 'spri_inpatient_completeness',
      label: 'SPRI (Surat Perintah Rawat Inap)',
      category: 'Administrasi Rawat Inap',
      numerator: passed ? 1 : 0,
      denominator: 1,
      percentage: passed ? 100 : 0,
      status: passed ? 'ok' : 'fail',
      summary: passed
        ? 'Surat Perintah Rawat Inap (SPRI) terkonfirmasi di ServiceRequest'
        : 'Pelayanan Rawat Inap belum dilengkapi dokumen SPRI (ServiceRequest)',
      details: passed
        ? ['Dokumen SPRI telah terbit dan terhubung dengan kunjungan rawat inap']
        : ['SPRI wajib diterbitkan oleh DPJP sebagai dasar penerimaan Rawat Inap'],
    });
  }
}

export type ClaimConfidenceOptions = {
  /** Facility codes (`kode_rs` / `kode_kemkes`) for which TTE is mandatory. Default: none. */
  tteMandatoryFacilityCodes?: string[];
};

export function isTteMandatoryForHospital(
  hospitalCode?: string | null,
  mandatoryCodes: string[] = []
): boolean {
  if (!hospitalCode) return false;
  return mandatoryCodes.includes(hospitalCode.toString().trim());
}

// Dimensi 12: Tanda Tangan Elektronik (TTE) - opsional kecuali faskes ditetapkan wajib
function evaluateDimension12(
  { claimDetail, allResources, serviceRequests, compositions }: ClaimConfidenceContext,
  dimensions: ConfidenceDimension[],
  options: ClaimConfidenceOptions
) {
  const isMandatory = isTteMandatoryForHospital(
    claimDetail.kode_rs || (claimDetail as any).kode_kemkes || '',
    options.tteMandatoryFacilityCodes
  );
  const provenances = getResourcesByType(allResources, 'Provenance');
  const signableCompositions = [...compositions];

  const spriRequests = serviceRequests.filter((sr) => {
    const codings = sr.code?.coding || [];
    return codings.some(
      (c: any) =>
        (c.system === KEMKES_TERMINOLOGY_SYSTEM && c.code === KEMKES_SPRI_REQUEST_CODE) ||
        (c.code || '').toLowerCase() === 'spri'
    );
  });
  const allSignable = [...signableCompositions, ...spriRequests];
  const totalSignable = Math.max(1, allSignable.length);

  let signedCount = 0;
  const details: string[] = [];

  allSignable.forEach((res) => {
    const resRef = `${res.resourceType}/${res.id}`;
    const hasSignature = provenances.some((prov) => {
      const targets = Array.isArray(prov.target) ? prov.target : [];
      const matchTarget = targets.some((t: any) => {
        const ref = typeof t === 'string' ? t : t?.reference;
        return ref && (ref === resRef || ref.startsWith(`${resRef}/`));
      });
      const hasSigData = Boolean(prov.signature?.[0]?.data);
      return matchTarget && hasSigData;
    });

    const title = res.title || res.code?.text || res.resourceType;
    if (hasSignature) {
      signedCount++;
      details.push(`${title}: Sudah bertanda tangan elektronik (TTE) ✓`);
    } else {
      details.push(`${title}: Belum bertanda tangan elektronik (TTE)`);
    }
  });

  details.push(
    isMandatory
      ? 'Keterangan: Penerapan TTE bersifat wajib untuk faskes ini'
      : 'Keterangan: Penerapan TTE saat ini masih bersifat opsional'
  );

  const hasAnySignatures = signedCount > 0;
  // Opsional: tanpa TTE persentase tetap 100 agar tidak menurunkan skor kesesuaian klaim
  const pct =
    isMandatory || hasAnySignatures ? Math.round((signedCount / totalSignable) * 100) : 100;

  let status: DimensionStatus = 'ok';
  if (isMandatory) status = pct === 100 ? 'ok' : pct >= 50 ? 'warn' : 'fail';

  let summary: string;
  if (isMandatory) {
    summary =
      signedCount === totalSignable
        ? `Seluruh ${totalSignable} dokumen telah memiliki TTE (Wajib)`
        : `${signedCount}/${totalSignable} dokumen bertanda tangan elektronik (TTE Wajib)`;
  } else {
    summary = hasAnySignatures
      ? `${signedCount}/${totalSignable} dokumen telah memiliki TTE (Masih Opsional)`
      : 'Belum ada dokumen bertanda tangan elektronik (Masih Opsional)';
  }

  dimensions.push({
    id: 'tte_completeness',
    label: isMandatory
      ? 'Tanda Tangan Elektronik (TTE)'
      : 'Tanda Tangan Elektronik (TTE) (Opsional)',
    category: 'Otentikasi & Legalitas',
    numerator: signedCount,
    denominator: totalSignable,
    percentage: pct,
    status,
    summary,
    details,
    isOptional: !isMandatory,
  });
}

export function evaluateClaimConfidence(
  claimDetail: ClaimDetail | null,
  encounterEverythings: EncounterEverythingBundle[] = [],
  options: ClaimConfidenceOptions = {}
): ConfidenceEvaluationResult {
  if (!claimDetail) {
    return {
      overallPercentage: 0,
      overallPassed: 0,
      overallTotal: 12,
      overallStatus: 'error',
      diagnosisFull: false,
      dimensions: [],
    };
  }

  // Flatten all resources across all encounters
  const allResources: any[] = [];
  encounterEverythings.forEach((bundle) => {
    const entries = entriesFrom(bundle);
    allResources.push(...entries);
  });

  const encounters = getResourcesByType(allResources, 'Encounter');
  const conditions = getResourcesByType(allResources, 'Condition');
  const procedures = getResourcesByType(allResources, 'Procedure');
  const chargeItems = getResourcesByType(allResources, 'ChargeItem');
  const serviceRequests = getResourcesByType(allResources, 'ServiceRequest');
  const specimens = getResourcesByType(allResources, 'Specimen');
  const observations = getResourcesByType(allResources, 'Observation');
  const diagnosticReports = getResourcesByType(allResources, 'DiagnosticReport');
  const imagingStudies = getResourcesByType(allResources, 'ImagingStudy');
  const medicationRequests = getResourcesByType(allResources, 'MedicationRequest');
  const medicationDispenses = getResourcesByType(allResources, 'MedicationDispense');
  const deviceRequests = getResourcesByType(allResources, 'DeviceRequest');
  const devices = getResourcesByType(allResources, 'Device');
  const compositions = getResourcesByType(allResources, 'Composition');

  const dimensions: ConfidenceDimension[] = [];
  const ctx: ClaimConfidenceContext = {
    claimDetail,
    allResources,
    encounterEverythings,
    encounters,
    conditions,
    procedures,
    chargeItems,
    serviceRequests,
    specimens,
    observations,
    diagnosticReports,
    imagingStudies,
    medicationRequests,
    medicationDispenses,
    deviceRequests,
    devices,
    compositions,
  };

  // =========================================================================
  evaluateDimension1(ctx, dimensions);

  evaluateDimension2(ctx, dimensions);

  evaluateDimension3(ctx, dimensions);

  evaluateDimension4(ctx, dimensions);

  evaluateDimension5(ctx, dimensions);

  evaluateDimension6(ctx, dimensions);

  evaluateDimension7(ctx, dimensions);

  evaluateDimension8(ctx, dimensions);

  evaluateDimension9(ctx, dimensions);

  evaluateDimension10(ctx, dimensions);

  evaluateDimension11(ctx, dimensions);

  evaluateDimension12(ctx, dimensions, options);

  // =========================================================================
  // Hitung Skor Akhir (Overall)
  // =========================================================================
  const activeDimensions = dimensions.filter((d) => d.status !== 'na');
  const passedDimensions = activeDimensions.filter((d) => d.status === 'ok');

  let totalPctSum = 0;
  activeDimensions.forEach((d) => {
    totalPctSum += d.percentage;
  });

  const overallPercentage =
    activeDimensions.length > 0 ? Math.round(totalPctSum / activeDimensions.length) : 100;

  // Rule #2: Jika diagnosa tidak terpenuhi 100%, status self matching menjadi error (perlu tindak lanjut)
  const diagDim = dimensions.find((d) => d.id === 'diagnosis_matching');
  const diagnosisFull =
    !diagDim || (diagDim.percentage === 100 && diagDim.numerator >= diagDim.denominator);

  let overallStatus: 'success' | 'warning' | 'error' =
    overallPercentage >= 80 ? 'success' : overallPercentage >= 60 ? 'warning' : 'error';

  if (!diagnosisFull) {
    overallStatus = 'error';
  }

  return {
    overallPercentage,
    overallPassed: passedDimensions.length,
    overallTotal: activeDimensions.length,
    overallStatus,
    diagnosisFull,
    dimensions,
  };
}

// Stable default: a fresh `[]` each render would defeat the useMemo below.
const NO_BUNDLES: EncounterEverythingBundle[] = [];

export function useClaimConfidence(
  claimDetail: ClaimDetail | null,
  encounterEverythings: EncounterEverythingBundle[] = NO_BUNDLES
): ConfidenceEvaluationResult {
  const tteMandatoryFacilityCodes = useOptionalIceKit()?.tteMandatoryFacilityCodes;
  return useMemo(
    () => evaluateClaimConfidence(claimDetail, encounterEverythings, { tteMandatoryFacilityCodes }),
    [claimDetail, encounterEverythings, tteMandatoryFacilityCodes]
  );
}
