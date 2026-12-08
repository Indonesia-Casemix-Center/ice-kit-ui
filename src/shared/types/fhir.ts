export type FHIRCoding = {
  code?: string;
  display?: string;
  system?: string;
};

export type FHIRReference = {
  reference?: string;
  display?: string;
};

export type FHIRPeriod = {
  start?: string;
  end?: string;
};

export type FHIRIdentifier = {
  system?: string;
  value?: string;
};

export type FHIRMeta = {
  lastUpdated?: string;
  versionId?: string;
};

export type FHIREncounter = {
  id?: string;
  resourceType?: string;
  status?: string;
  class?: FHIRCoding;
  classHistory?: Array<{
    class?: FHIRCoding;
    period?: FHIRPeriod;
  }>;
  period?: FHIRPeriod;
  subject?: FHIRReference;
  location?: Array<{
    location?: FHIRReference;
    period?: FHIRPeriod;
    extension?: Array<{
      url?: string;
      extension?: Array<{
        url?: string;
        valueCodeableConcept?: {
          coding?: Array<FHIRCoding>;
        };
      }>;
    }>;
  }>;
  serviceProvider?: FHIRReference;
  participant?: Array<{
    individual?: FHIRReference;
    type?: Array<{
      coding?: Array<FHIRCoding>;
    }>;
  }>;
  diagnosis?: Array<{
    condition?: FHIRReference;
    rank?: number;
    use?: {
      coding?: Array<FHIRCoding>;
    };
  }>;
  identifier?: Array<FHIRIdentifier>;
  account?: Array<FHIRReference>;
  statusHistory?: Array<{
    status?: string;
    period?: FHIRPeriod;
  }>;
  meta?: FHIRMeta;
  [key: string]: any;
};

export type EncounterLocation = {
  location: FHIRReference;
  period?: FHIRPeriod;
  upgradeClassIndicator?: FHIRCoding;
  serviceClass?: FHIRCoding;
};

export type FHIRCodeableConcept = {
  coding?: Array<FHIRCoding>;
  text?: string;
};

export type FHIRCompositionSection = {
  code?: FHIRCodeableConcept;
  title?: string;
  entry?: Array<FHIRReference>;
  section?: Array<FHIRCompositionSection>;
  text?: { div?: string; status?: string };
  [key: string]: any;
};

export type FHIRComposition = {
  id?: string;
  resourceType?: string;
  status?: string;
  date?: string;
  title?: string;
  type?: FHIRCodeableConcept;
  category?: Array<FHIRCodeableConcept>;
  subject?: FHIRReference;
  encounter?: FHIRReference;
  author?: Array<FHIRReference>;
  custodian?: FHIRReference;
  identifier?: FHIRIdentifier;
  meta?: FHIRMeta;
  section?: Array<FHIRCompositionSection>;
  [key: string]: any;
};
