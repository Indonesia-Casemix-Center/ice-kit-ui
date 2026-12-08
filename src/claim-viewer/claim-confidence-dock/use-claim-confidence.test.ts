import { it, expect, describe } from 'vitest';

import {
  normalizeCode,
  formatIcd9Code,
  formatIcd10Code,
  evaluateClaimConfidence,
} from './use-claim-confidence';

describe('use-claim-confidence', () => {
  describe('formatting helpers', () => {
    it('formats ICD-10 codes preserving and adding dots correctly', () => {
      expect(formatIcd10Code('N93.9')).toBe('N93.9');
      expect(formatIcd10Code('I69.3')).toBe('I69.3');
      expect(formatIcd10Code('N939')).toBe('N93.9');
      expect(formatIcd10Code('I693')).toBe('I69.3');
      expect(formatIcd10Code('A09')).toBe('A09');
    });

    it('formats ICD-9 codes preserving and adding dots correctly', () => {
      expect(formatIcd9Code('99.04')).toBe('99.04');
      expect(formatIcd9Code('9904')).toBe('99.04');
      expect(formatIcd9Code('88.76')).toBe('88.76');
    });

    it('normalizes codes for safe matching', () => {
      expect(normalizeCode('N93.9')).toBe('N939');
      expect(normalizeCode('i69.3')).toBe('I693');
    });
  });

  describe('evaluateClaimConfidence rules', () => {
    it('forces overallStatus to error if diagnosis is not 100%, even when percentage is high', () => {
      const claimDetail: any = {
        sep: '0000R0000000V000001',
        ptd: '1',
        kelas_rawat: '3',
        admission_date: '2023-07-04',
        discharge_date: '2023-07-24',
        los: '20',
        diaglist_expanded: [
          { code: 'N93.9', display: 'Abnormal uterine and vaginal bleeding, unspecified', rank: 1 },
          { code: 'I69.3', display: 'Sequelae of cerebral infarction', rank: 2 },
        ],
        proclist_expanded: [],
        c2: {
          billing_group: {},
        },
      };

      // Encounter bundle with only Condition N93.9 (missing I69.3)
      const mockBundle: any = {
        resourceType: 'Bundle',
        entry: [
          {
            resource: {
              resourceType: 'Encounter',
              id: 'enc-1',
              class: { code: 'IMP', display: 'Inpatient' },
              period: { start: '2023-07-04', end: '2023-07-24' },
            },
          },
          {
            resource: {
              resourceType: 'Condition',
              code: {
                coding: [{ system: 'http://hl7.org/fhir/sid/icd-10', code: 'N93.9' }],
              },
            },
          },
          {
            resource: {
              resourceType: 'ServiceRequest',
              code: {
                coding: [{ system: 'http://terminology.kemkes.go.id', code: 'spri' }],
              },
            },
          },
          {
            resource: {
              resourceType: 'Composition',
              title: 'Resume Medis Rawat Inap',
              type: { coding: [{ code: '34105-7' }] },
            },
          },
        ],
      };

      const result = evaluateClaimConfidence(claimDetail, [mockBundle]);

      // Diagnosis matching should be 1/2 (50%)
      const diagDim = result.dimensions.find((d) => d.id === 'diagnosis_matching');
      expect(diagDim).toBeDefined();
      expect(diagDim?.percentage).toBe(50);
      expect(diagDim?.details).toContain('Cocok: N93.9');
      expect(diagDim?.details).toContain('Belum tertera di Condition FHIR: I69.3');

      // Rule #2 verification: Diagnosis < 100% means status error (perlu tindak lanjut)
      expect(result.diagnosisFull).toBe(false);
      expect(result.overallStatus).toBe('error');
    });

    it('verifies SPRI is required for rawat inap and N/A for ambulatory or emergency', () => {
      const inpatientClaim: any = {
        sep: '0000R0000000V000001',
        ptd: '1',
        kelas_rawat: '1',
      };
      const outpatientClaim: any = {
        sep: '0000R0000000V000002',
        ptd: '2',
      };
      const emergencyClaim: any = {
        sep: '0000R0000000V000003',
        ptd: '2',
      };
      const emergencyBundle: any = {
        resourceType: 'Bundle',
        entry: [
          {
            resource: {
              resourceType: 'Encounter',
              id: 'enc-emer',
              class: { code: 'EMER', display: 'Emergency' },
            },
          },
        ],
      };

      const inpatResult = evaluateClaimConfidence(inpatientClaim, []);
      const spriInpat = inpatResult.dimensions.find((d) => d.id === 'spri_inpatient_completeness');
      expect(spriInpat?.status).toBe('fail'); // Missing SPRI for inpatient

      const outpatResult = evaluateClaimConfidence(outpatientClaim, []);
      const spriOutpat = outpatResult.dimensions.find(
        (d) => d.id === 'spri_inpatient_completeness'
      );
      expect(spriOutpat?.status).toBe('na'); // N/A for outpatient

      const emerResult = evaluateClaimConfidence(emergencyClaim, [emergencyBundle]);
      const spriEmer = emerResult.dimensions.find((d) => d.id === 'spri_inpatient_completeness');
      expect(spriEmer?.status).toBe('na'); // N/A for emergency
    });

    it('penalizes overall score when Resume Medis is missing in an encounter', () => {
      const claimDetail: any = {
        sep: '0000R0000000V000001',
        ptd: '2',
      };

      // Bundle without Composition (no Resume Medis)
      const bundleWithoutResume: any = {
        resourceType: 'Bundle',
        entry: [
          {
            resource: {
              resourceType: 'Encounter',
              id: 'enc-1',
              class: { code: 'AMB', display: 'Outpatient' },
            },
          },
        ],
      };

      const result = evaluateClaimConfidence(claimDetail, [bundleWithoutResume]);
      const resumeDim = result.dimensions.find((d) => d.id === 'resume_medis_completeness');
      expect(resumeDim).toBeDefined();
      expect(resumeDim?.percentage).toBe(0);
      expect(resumeDim?.status).toBe('fail');
    });

    it('includes TTE as optional dimension without lowering score when missing for default hospital', () => {
      const claimDetail: any = {
        sep: '0000R0000000V000001',
        ptd: '2',
      };

      const bundle: any = {
        resourceType: 'Bundle',
        entry: [
          {
            resource: {
              resourceType: 'Composition',
              id: 'comp-1',
              title: 'Resume Medis Rawat Jalan',
              type: { coding: [{ code: '88645-7' }] },
            },
          },
        ],
      };

      const result = evaluateClaimConfidence(claimDetail, [bundle]);
      const tteDim = result.dimensions.find((d) => d.id === 'tte_completeness');
      expect(tteDim).toBeDefined();
      expect(tteDim?.isOptional).toBe(true);
      expect(tteDim?.percentage).toBe(100); // Does not penalize score because it's optional
      expect(tteDim?.summary).toContain('Masih Opsional');
    });

    it('makes TTE mandatory and lowers score when missing for mandatory hospitals', () => {
      ['0000001', '0000002'].forEach((kodeRs) => {
        const claimDetail: any = {
          sep: '0000R0000000V000008',
          kode_rs: kodeRs,
          ptd: '2',
        };

        const bundle: any = {
          resourceType: 'Bundle',
          entry: [
            {
              resource: {
                resourceType: 'Composition',
                id: 'comp-1',
                title: 'Resume Medis Rawat Jalan',
                type: { coding: [{ code: '88645-7' }] },
              },
            },
          ],
        };

        const result = evaluateClaimConfidence(claimDetail, [bundle], {
          tteMandatoryFacilityCodes: ['0000001', '0000002'],
        });
        const tteDim = result.dimensions.find((d) => d.id === 'tte_completeness');
        expect(tteDim).toBeDefined();
        expect(tteDim?.isOptional).toBe(false);
        expect(tteDim?.label).toBe('Tanda Tangan Elektronik (TTE)');
        expect(tteDim?.percentage).toBe(0);
        expect(tteDim?.status).toBe('fail');
        expect(tteDim?.summary).toContain('TTE Wajib');
      });
    });

    it('verifies Dimensi 1 for rawat jalan only checks visit date without Kelas Hak & LOS', () => {
      const outpatientClaim: any = {
        sep: '0000R0000000V000002',
        ptd: '2',
        admission_date: '2023-07-04',
      };
      const outpatientBundle: any = {
        resourceType: 'Bundle',
        entry: [
          {
            resource: {
              resourceType: 'Encounter',
              id: 'enc-outpat',
              class: { code: 'AMB', display: 'Outpatient' },
              period: { start: '2023-07-04' },
            },
          },
        ],
      };

      const result = evaluateClaimConfidence(outpatientClaim, [outpatientBundle]);
      const dim1 = result.dimensions.find((d) => d.id === 'encounter_period_class');
      expect(dim1).toBeDefined();
      expect(dim1?.label).toBe('Tanggal Perawatan (Rawat Jalan)');
      expect(dim1?.denominator).toBe(1); // Only 1 check (Tanggal), no LOS or Kelas Hak
      expect(dim1?.numerator).toBe(1);
      expect(dim1?.percentage).toBe(100);
      expect(dim1?.status).toBe('ok');
    });
  });
});
