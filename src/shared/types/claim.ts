// ----------------------------------------------------------------------
// Claim Types - Single Source of Truth
// Based on backend Go model structure
// ----------------------------------------------------------------------

/**
 * InagrouperResponse represents the response from INA Grouper service
 */
export type InagrouperResponse = {
  diag_lists: string;
  proc_lists: string;
  mdc_number: string;
  mdc_description: string;
  drg_code: string;
  drg_description: string;
  grouper_version: string;
  logic_version: string;
};

/**
 * Idrg represents Indonesian DRG (Diagnosis Related Group) information
 * Extends InagrouperResponse with additional cost weight fields
 */
export type Idrg = {
  diag_lists: string;
  proc_lists: string;
  mdc_number: string;
  mdc_description: string;
  drg_code: string;
  drg_description: string;
  grouper_version: string;
  logic_version: string;
  cost_weight: string; // base cost weight
  sa_cost_weight: string; // sub-acute cost weight
  ch_cost_weight: string; // chronic cost weight
  adj_cost_weight: string; // adjustment cost weight by los (outlier)
  total_cost_weight: string; // total cost weight = base + sub-acute + chronic + adjustment
};

/**
 * Ventilator represents ventilator usage information
 * StartDttm and StopDttm are optional and may be omitted if empty or "0000-00-00 00:00:00"
 */
export type Ventilator = {
  use_ind: string;
  start_dttm?: string;
  stop_dttm?: string;
};

/**
 * ApgarScore represents APGAR score information
 */
export type ApgarScore = {
  menit_1: {
    appearance: string;
    pulse: string;
    grimace: string;
    activity: string;
    respiration: string;
  };
  menit_5: {
    appearance: string;
    pulse: string;
    grimace: string;
    activity: string;
    respiration: string;
  };
};

/**
 * Delivery represents delivery information
 */
export type Delivery = {
  delivery_sequence: string;
  delivery_method: string;
  delivery_dttm: string;
  letak_janin: string;
  kondisi: string;
  use_manual: string;
  use_forcep: string;
  use_vacuum: string;
  shk_spesimen_ambil: string;
  shk_spesimen_dttm: string;
  shk_lokasi: string;
  shk_alasan: string;
};

/**
 * Persalinan represents childbirth information
 */
export type Persalinan = {
  usia_kehamilan: string;
  gravida: string;
  partus: string;
  abortus: string;
  onset_kontraksi: string;
  delivery?: Delivery[];
};

/**
 * BillingGroup represents billing group amounts
 */
export type BillingGroup = {
  procedure_amt: string;
  surgical_amt: string;
  consul_amt: string;
  expert_amt: string;
  nursing_amt: string;
  ancillary_amt: string;
  blood_amt: string;
  laboratory_amt: string;
  radiology_amt: string;
  rehab_amt: string;
  room_amt: string;
  intensive_amt: string;
  drug_amt: string;
  device_amt: string;
  consumable_amt: string;
  device_rent_amt: string;
  drug_chronic_amt: string;
  drug_chemo_amt: string;
};

/**
 * SelisihBiaya represents cost difference information
 */
export type SelisihBiaya = {
  nilai: string;
  pembayar: string;
  naik_kelas: string;
};

/**
 * C2 represents claim category 2 data
 */
export type C2 = {
  upgrade_class_ind: string;
  upgrade_class_class: string;
  upgrade_class_los: string;
  upgrade_class_payor: unknown;
  add_payment_amt: string;
  add_payment_pct: string;
  grouper_dttm: string;
  cob_id: string;
  admission_tm: string;
  discharge_tm: string;
  birth_tm: string;
  sitb_response: unknown;
  cara_masuk: string;
  sistole: string;
  diastole: string;
  billing_group: BillingGroup;
  selisih_biaya: SelisihBiaya;
  ventilator?: Ventilator;
  dializer_single_use: string;
  alteplase_ind: string;
  kantong_darah: string;
  apgar_score?: ApgarScore;
  persalinan?: Persalinan;
};

export type CodeExpanded = {
  rank: number;
  code: string;
  display: string;
};

/**
 * Claim represents a JKN (Jaminan Kesehatan Nasional) claim
 * This is the single source of truth for claim data structure
 */
export type Claim = {
  // Basic facility and patient information
  kode_rs: string;
  kelas_rs: string;
  kelas_rawat: string;
  kode_tarif: string;
  ptd: string;

  // Dates and times
  admission_date: string;
  discharge_date: string;
  birth_date: string;
  birth_weight: string;

  // Patient demographics
  sex: string;
  discharge_status: string;
  nama_pasien: string;
  mrn: string;
  umur_tahun: number;
  umur_hari: number;
  nokartu: string;

  // Medical information
  diaglist: string;
  diaglist_expanded: CodeExpanded[];
  proclist: string;
  proclist_expanded: CodeExpanded[];
  dpjp: string;
  sep: string;

  // ADL (Activities of Daily Living) indicators
  adl1: string;
  adl2: string;

  // Inpatient indicators
  in_sp: string;
  in_sr: string;
  in_si: string;
  in_sd: string;

  // INA-CBG grouping information
  inacbg: string;
  subacute: string;
  chronic: string;
  sp: string;
  sr: string;
  si: string;
  sd: string;
  deskripsi_inacbg: string;
  tarif_inacbg: string;
  tarif_subacute: string;
  tarif_chronic: string;

  // Special procedure descriptions and tariffs
  deskripsi_sp: string;
  tarif_sp: string;
  deskripsi_sr: string;
  tarif_sr: string;
  deskripsi_si: string;
  tarif_si: string;
  deskripsi_sd: string;
  tarif_sd: string;

  // Financial information
  total_tarif: string;
  tarif_rs: string;
  tarif_poli_eks: string;

  // Length of stay and ICU information
  los: string;
  icu_indikator: string;
  icu_los: string;
  vent_hour: string;

  // Payor and coder information
  payor_id: string;
  coder_id: string;

  // Version information
  versi_inacbg: string;
  versi_grouper: string;

  // Category fields
  c1: string;
  c2: C2;
  c3: string;
  c4: string;

  // Grouper responses
  inagrouper_response?: InagrouperResponse;
  idrg?: Idrg;

  // SatuSehat integration
  satusehat_encounter: string[];
  satusehat_organization_id: string;
  satusehat_patient: string;
  satusehat_claim_id: string;
  satusehat_coverage_id: string;

  // Metadata
  hash_id: string;
  inserted_at?: string;
  updated_at?: string;

  //Additional fields for BPJS Integration
  api_1?: string;
  api_2?: string;
  api_3?: string;
  api_4?: string;
  api_5?: string;
  api_6?: string;
};

// ----------------------------------------------------------------------
// Helper types for specific use cases
// ----------------------------------------------------------------------

/**
 * ClaimListItem - Simplified claim type for list views
 * Contains only fields needed for table display
 */
export type ClaimListItem = Pick<
  Claim,
  | 'hash_id'
  | 'kode_rs'
  | 'sep'
  | 'nama_pasien'
  | 'nokartu'
  | 'admission_date'
  | 'discharge_date'
  | 'total_tarif'
  | 'inacbg'
  | 'deskripsi_inacbg'
  | 'los'
  | 'satusehat_encounter'
>;

/**
 * ClaimDetail - Full claim detail type for detail views
 * This is essentially the full Claim type
 */
export type ClaimDetail = Claim;
