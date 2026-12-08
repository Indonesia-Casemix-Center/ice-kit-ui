import type { ClaimDetail } from '~/shared/types/claim';

import { FIXTURE_SEP, FIXTURE_CARD_NO } from './ids';

/** Synthetic claim: only the fields the viewer reads in smoke tests are filled, the rest is empty. */
export const claimDetailFixture = {
  sep: FIXTURE_SEP,
  nokartu: FIXTURE_CARD_NO,
  nama_pasien: 'Pasien Contoh',
  mrn: 'MRN-0001',
  sex: '2',
  kode_rs: 'RS-CONTOH',
  kelas_rs: 'C',
  kelas_rawat: '3',
  kode_tarif: 'CP',
  admission_date: '2025-01-01 08:00:00',
  discharge_date: '2025-01-03 10:00:00',
  diaglist: 'A00',
  diaglist_expanded: [],
  proclist: '',
  proclist_expanded: [],
  dpjp: 'dr. Contoh Satu, Sp.X',
  c2: {},
} as unknown as ClaimDetail;
