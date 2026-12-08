import { useMemo } from 'react';

type DiagnosisData = {
  admissionDiagnoses: any[];
  chiefComplaints: any[];
  primaryDiagnoses: any[];
  secondaryDiagnoses: any[];
  dischargeDiagnoses: any[];
  finalDischargeDiagnoses: any[];
};

export function useDiagnosisExtraction(encounterDiagnosis: any[] = []): DiagnosisData {
  return useMemo(() => {
    const diagnoses = encounterDiagnosis || [];

    // Sort diagnoses by rank
    const sortedDiagnoses = [...diagnoses].sort((a: any, b: any) => {
      const rankA = a.rank || 999;
      const rankB = b.rank || 999;
      return rankA - rankB;
    });

    // Extract admission diagnosis
    const admissionDiagnoses = sortedDiagnoses.filter((d: any) => {
      const useCode = d.use?.coding?.[0]?.code || '';
      const useDisplay = (d.use?.coding?.[0]?.display || '').toLowerCase();
      const rank = d.rank || 999;
      return (
        useCode === 'admission' ||
        useDisplay.includes('admission') ||
        (rank === 1 && (useCode === 'primary' || useDisplay.includes('primary')))
      );
    });

    // Extract chief complaint
    const chiefComplaints = sortedDiagnoses.filter((d: any) => {
      const useCode = d.use?.coding?.[0]?.code || '';
      const useDisplay = (d.use?.coding?.[0]?.display || '').toLowerCase();
      return (
        useCode === 'chief-complaint' ||
        useDisplay.includes('chief') ||
        useDisplay.includes('complaint') ||
        useDisplay.includes('keluhan')
      );
    });

    // Extract discharge diagnosis
    const dischargeDiagnoses = sortedDiagnoses.filter((d: any) => {
      const useCode = d.use?.coding?.[0]?.code || '';
      const useDisplay = (d.use?.coding?.[0]?.display || '').toLowerCase();
      return (
        useCode === 'discharge' || useDisplay.includes('discharge') || useDisplay.includes('final')
      );
    });

    // Extract primary diagnoses
    const primaryDiagnoses = sortedDiagnoses.filter((d: any) => {
      const useCode = d.use?.coding?.[0]?.code || '';
      const useDisplay = (d.use?.coding?.[0]?.display || '').toLowerCase();
      const rank = d.rank || 999;
      return useCode === 'primary' || useDisplay.includes('primary') || rank === 1;
    });

    // Extract secondary diagnoses
    const secondaryDiagnoses = sortedDiagnoses.filter((d: any) => {
      const useCode = d.use?.coding?.[0]?.code || '';
      const useDisplay = (d.use?.coding?.[0]?.display || '').toLowerCase();
      const rank = d.rank || 999;
      return (
        (useCode === 'secondary' ||
          useDisplay.includes('secondary') ||
          useDisplay.includes('comorbidity')) &&
        rank > 1
      );
    });

    // Use discharge diagnoses if available, otherwise use primary+secondary
    const finalDischargeDiagnoses =
      dischargeDiagnoses.length > 0
        ? dischargeDiagnoses
        : [...primaryDiagnoses, ...secondaryDiagnoses];

    return {
      admissionDiagnoses,
      chiefComplaints,
      primaryDiagnoses,
      secondaryDiagnoses,
      dischargeDiagnoses,
      finalDischargeDiagnoses,
    };
  }, [encounterDiagnosis]);
}
