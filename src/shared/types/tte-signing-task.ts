export const TTE_SIGNING_CART_MAX_ITEMS = 20;

export const TTE_SIGNING_CART_STORAGE_KEY = 'TTE_SIGNING_CART';

export type TteSigningCartItem = {
  id: string;
  provenanceId: string | null;
  targetReference: string;
  resourceType: string;
  resourceId: string;
  encounterId: string;
  documentTitle: string;
  resourceDate?: string;
  signerDisplay?: string;
  signed: boolean;
  /** true when signed Provenance version differs from current resource version */
  contentChanged?: boolean;
  /** Sticky notice: document had a stale signed Provenance (persists during re-sign until reset/sign) */
  hadStaleSignature?: boolean;
  ensuringProvenance?: boolean;
  resettingProvenance?: boolean;
  addedAt: number;
  selected: boolean;
};

export type TteSigningCartEncounterMeta = {
  encounterId: string;
  label: string;
  sortKey: number;
};

export type TteSigningCartEncounterGroup = TteSigningCartEncounterMeta & {
  items: TteSigningCartItem[];
};

export type TteSigningCartStoredState = {
  items: TteSigningCartItem[];
  encounterMeta: TteSigningCartEncounterMeta[];
  activeEncounterId: string | null;
};

export type TteSigningTaskRequest = {
  encounterId?: string;
  provenanceIds: string[];
  taskCode?: string;
};

/** FHIR Task payload from SATUSEHAT (fields used by cart poll: status, output). */
export type TteSigningTaskResource = Record<string, unknown> & {
  status?: string;
  output?: Array<{
    type?: { coding?: Array<{ code?: string; display?: string; system?: string }> };
    valueReference?: { reference?: string };
  }>;
};

export type TteSigningTaskResult = {
  taskId: string;
  task: TteSigningTaskResource;
  created?: boolean;
};

export type TteSigningCartSyncItemInput = Omit<
  TteSigningCartItem,
  'id' | 'addedAt' | 'selected' | 'ensuringProvenance' | 'resettingProvenance'
>;

export type TteSigningCartSyncGroupMeta = {
  label: string;
  sortKey: number;
};
