import { useEffect } from 'react';

import { useTte } from '~/tte/use-tte';
import { getEncounterIdFromResources } from '~/integrated-viewer/utils/fhir-helpers';
import {
  sortEncounterBundles,
  buildEncounterGroupLabel,
} from '~/integrated-viewer/utils/encounter-group-label';

import type { EncounterEverythingBundle } from './use-encounter-data';

export function useSyncTteSigningCart(encounterEverythings: EncounterEverythingBundle[]) {
  const { enabled, adapter } = useTte();
  const replaceSyncedEncounters = adapter?.syncEncounters;

  useEffect(() => {
    if (!replaceSyncedEncounters) {
      return;
    }

    if (!enabled || !encounterEverythings.length) {
      replaceSyncedEncounters([]);
      return;
    }

    const sorted = sortEncounterBundles(encounterEverythings);
    const encounters = sorted
      .map((bundle, sortKey) => {
        const encounterId = getEncounterIdFromResources(bundle);
        if (!encounterId) {
          return null;
        }

        return {
          encounterId,
          bundle,
          groupMeta: {
            label: buildEncounterGroupLabel(bundle),
            sortKey,
          },
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    replaceSyncedEncounters(encounters);
  }, [enabled, encounterEverythings, replaceSyncedEncounters]);
}
