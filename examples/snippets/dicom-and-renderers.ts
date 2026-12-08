// DICOM auth and a custom card for a FHIR resource type.
// Requires the optional Cornerstone peers. The viewer initialises Cornerstone itself when first opened.
import { createElement } from 'react';
import { registerResourceRenderer } from '@indonesia-casemix-center/ice-kit-ui';
import { configureCornerstoneAuth } from '@indonesia-casemix-center/ice-kit-ui/dicom';

// Cookie auth is the default (`withCredentials: true`). Call this before the first viewer opens.
configureCornerstoneAuth({ withCredentials: true });

// Replaces or adds the card for `Basic` resources. Returns an unregister function.
export const unregister = registerResourceRenderer('Basic', ({ resource }) =>
  createElement('div', null, `Basic/${resource?.id}`)
);
