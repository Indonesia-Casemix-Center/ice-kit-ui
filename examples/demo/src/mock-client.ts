import type { IceClient } from 'ice-kit-ui';

import { bundleMinimal } from '../../../src/__fixtures__/bundle-minimal';
import { claimDetailFixture } from '../../../src/__fixtures__/claim-detail';

const emptyBundle = { resourceType: 'Bundle', type: 'searchset', entry: [] };
const ok = <T,>(data: T) => Promise.resolve(data);

/** In-memory IceClient backed by the synthetic fixtures. No network. */
export const mockClient = {
  baseUrl: '',
  getEncounterEverything: () => ok(bundleMinimal),
  getClaimDetailBySep: () => ok({ statusCode: 200, message: 'ok', data: claimDetailFixture }),
  searchEncountersBySubject: () => ok(emptyBundle),
  searchCoverageEligibilityResponseBySep: () => ok(emptyBundle),
  getFhirResourceHistory: () => ok({ resourceType: 'Bundle', type: 'history', entry: [] }),
  getResourceProvenance: () => ok({ statusCode: 200, message: 'ok', data: null }),
} as unknown as IceClient;
