import { it, expect, describe } from 'vitest';

import {
  buildMapEmbedUrl,
  extractHistoryVersionId,
  decodeSignatureDataToJwt,
  findProvenanceForResource,
  pickBestProvenanceMatches,
  pickSigningProvenanceMatch,
  getProvenanceSignerDisplay,
  extractKidFromSignatureData,
  resolveTteProvenanceVerdict,
  validateProvenanceSignature,
  resolveHistoryVersionTteStatus,
  provenanceSearchBundleHasSignature,
  extractProvenancesFromSearchBundle,
  getResourceAuthorOrRequesterDisplay,
  extractSigningLocationFromProvenance,
  extractSignedProvenancesFromSearchBundle,
} from './provenance-helpers';

// Synthetic JWT (alg ES256, fake issuer/hash/kid), built at runtime so no opaque blob is committed.
const b64url = (value: object | string) =>
  btoa(typeof value === 'string' ? value : JSON.stringify(value))
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
const SAMPLE_SIGNATURE_DATA = btoa(
  [
    b64url({ alg: 'ES256' }),
    b64url({
      iss: 'Composition/00000000-0000-4000-8000-000000000099',
      resourceHash: 'c3ludGhldGljLWhhc2g',
      iat: 1700000000,
      kid: '0123456789ABCDEF0123456789ABCDEF',
    }),
    b64url('synthetic-signature'),
  ].join('.')
);

const SAMPLE_COMP_ID = '00000000-0000-4000-8000-000000000008';
const SAMPLE_CURRENT_VERSION = 'MTc4NDU5MTA1NjI3MTI5MDAwMA';
const SAMPLE_SIGNED_VERSION = 'MTc2NTUyOTE5ODQ0NjY3NjAwMA';

describe('pickBestProvenanceMatches', () => {
  it('prefers signed provenance over unsigned', () => {
    const sorted = pickBestProvenanceMatches([
      { id: 'unsigned', recorded: '2024-01-02T00:00:00Z', signature: [{ data: '' }] },
      { id: 'signed', recorded: '2024-01-01T00:00:00Z', signature: [{ data: 'abc' }] },
    ]);

    expect(sorted[0].id).toBe('signed');
  });

  it('prefers latest recorded when signature state matches', () => {
    const sorted = pickBestProvenanceMatches([
      { id: 'older', recorded: '2024-01-01T00:00:00Z', signature: [{ data: '' }] },
      { id: 'newer', recorded: '2024-01-02T00:00:00Z', signature: [{ data: '' }] },
    ]);

    expect(sorted[0].id).toBe('newer');
  });

  it('prefers signed provenance over unsigned even when unsigned is newer (comp_rev sample)', () => {
    const sorted = pickBestProvenanceMatches([
      {
        id: '4ad6e0ce',
        recorded: '2026-07-21T10:01:50+07:00',
        meta: { lastUpdated: '2026-07-21T03:07:15.918062+00:00' },
        signature: [],
      },
      {
        id: '155d6164',
        recorded: '2026-06-24T02:01:18.000Z',
        meta: { lastUpdated: '2026-07-20T23:09:57.668261+00:00' },
        signature: [{ data: 'signed-jws' }],
      },
    ]);

    expect(sorted[0].id).toBe('155d6164');
  });
});

describe('extractHistoryVersionId', () => {
  it('parses version from history reference', () => {
    expect(
      extractHistoryVersionId(
        `Composition/${SAMPLE_COMP_ID}/_history/${SAMPLE_SIGNED_VERSION}`,
        'Composition',
        SAMPLE_COMP_ID
      )
    ).toBe(SAMPLE_SIGNED_VERSION);
  });

  it('returns null for unversioned reference', () => {
    expect(
      extractHistoryVersionId(`Composition/${SAMPLE_COMP_ID}`, 'Composition', SAMPLE_COMP_ID)
    ).toBeNull();
  });
});

describe('provenanceSearchBundleHasSignature', () => {
  it('returns true when a Provenance entry has signature.data', () => {
    expect(
      provenanceSearchBundleHasSignature({
        entry: [
          {
            resource: {
              resourceType: 'Provenance',
              signature: [{ data: 'signed-jws' }],
            },
          },
        ],
      })
    ).toBe(true);
  });

  it('returns false for empty bundle', () => {
    expect(provenanceSearchBundleHasSignature({ entry: [] })).toBe(false);
    expect(provenanceSearchBundleHasSignature(null)).toBe(false);
    expect(provenanceSearchBundleHasSignature(undefined)).toBe(false);
  });

  it('returns false when Provenance has no signature data', () => {
    expect(
      provenanceSearchBundleHasSignature({
        entry: [
          {
            resource: {
              resourceType: 'Provenance',
              signature: [],
            },
          },
        ],
      })
    ).toBe(false);
    expect(
      provenanceSearchBundleHasSignature({
        entry: [
          {
            resource: {
              resourceType: 'Provenance',
              signature: [{ data: '   ' }],
            },
          },
        ],
      })
    ).toBe(false);
  });

  it('ignores non-Provenance entries without signature', () => {
    expect(
      provenanceSearchBundleHasSignature({
        entry: [
          {
            resource: {
              resourceType: 'Composition',
              signature: [{ data: 'not-provenance' }],
            },
          },
        ],
      })
    ).toBe(false);
  });
});

describe('extractSignedProvenancesFromSearchBundle', () => {
  it('returns only Provenances with signature data', () => {
    const signed = extractSignedProvenancesFromSearchBundle({
      entry: [
        {
          resource: {
            resourceType: 'Provenance',
            id: 'signed',
            signature: [{ data: 'jws' }],
          },
        },
        {
          resource: {
            resourceType: 'Provenance',
            id: 'unsigned',
            signature: [],
          },
        },
      ],
    });

    expect(signed).toHaveLength(1);
    expect(signed[0].id).toBe('signed');
  });

  it('extractProvenancesFromSearchBundle includes unsigned Provenances', () => {
    const all = extractProvenancesFromSearchBundle({
      entry: [
        {
          resource: {
            resourceType: 'Provenance',
            id: 'unsigned',
            signature: [],
          },
        },
      ],
    });
    expect(all).toHaveLength(1);
  });
});

describe('resolveHistoryVersionTteStatus', () => {
  const composition = {
    resourceType: 'Composition',
    id: SAMPLE_COMP_ID,
  };

  const signedProvenance = {
    id: 'signed-prov',
    target: [
      {
        reference: `Composition/${SAMPLE_COMP_ID}/_history/${SAMPLE_SIGNED_VERSION}`,
      },
    ],
    signature: [{ data: 'signed-jws' }],
  };

  const unsignedProvenance = {
    id: 'unsigned-prov',
    target: [
      {
        reference: `Composition/${SAMPLE_COMP_ID}/_history/${SAMPLE_CURRENT_VERSION}`,
      },
    ],
    signature: [],
  };

  const unversionedProvenance = {
    id: 'legacy-prov',
    target: [{ reference: `Composition/${SAMPLE_COMP_ID}` }],
    signature: [{ data: 'signed-jws' }],
  };

  it('returns signed for version targeted by provenance with signature.data', () => {
    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_SIGNED_VERSION, [signedProvenance])
    ).toBe('signed');
  });

  it('returns null for version not targeted by any provenance', () => {
    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_CURRENT_VERSION, [signedProvenance])
    ).toBeNull();
  });

  it('returns unsigned for version targeted by provenance without signature.data', () => {
    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_CURRENT_VERSION, [unsignedProvenance])
    ).toBe('unsigned');
  });

  it('resolves each version independently when multiple provenances exist', () => {
    const provenances = [signedProvenance, unsignedProvenance];

    expect(resolveHistoryVersionTteStatus(composition, SAMPLE_SIGNED_VERSION, provenances)).toBe(
      'signed'
    );
    expect(resolveHistoryVersionTteStatus(composition, SAMPLE_CURRENT_VERSION, provenances)).toBe(
      'unsigned'
    );
  });

  it('prefers signed when both signed and unsigned target the same version', () => {
    const alsoUnsignedSameVersion = {
      id: 'also-unsigned',
      target: [
        {
          reference: `Composition/${SAMPLE_COMP_ID}/_history/${SAMPLE_SIGNED_VERSION}`,
        },
      ],
      signature: [],
    };

    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_SIGNED_VERSION, [
        alsoUnsignedSameVersion,
        signedProvenance,
      ])
    ).toBe('signed');
  });

  it('returns null when provenance target has no history segment', () => {
    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_SIGNED_VERSION, [unversionedProvenance])
    ).toBeNull();
    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_CURRENT_VERSION, [unversionedProvenance])
    ).toBeNull();
  });

  it('attributes unversioned signed provenance to the Current row', () => {
    expect(
      resolveHistoryVersionTteStatus(
        { ...composition, meta: { versionId: SAMPLE_CURRENT_VERSION } } as any,
        SAMPLE_CURRENT_VERSION,
        [unversionedProvenance],
        { currentVersionId: SAMPLE_CURRENT_VERSION }
      )
    ).toBe('signed');

    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_SIGNED_VERSION, [unversionedProvenance], {
        currentVersionId: SAMPLE_CURRENT_VERSION,
      })
    ).toBeNull();
  });

  it('shows signed on Current when history target pins the current version with signature.data', () => {
    const signedOnCurrent = {
      id: 'signed-current',
      target: [
        {
          reference: `Composition/${SAMPLE_COMP_ID}/_history/${SAMPLE_CURRENT_VERSION}`,
        },
      ],
      signature: [{ data: 'signed-jws' }],
    };

    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_CURRENT_VERSION, [signedOnCurrent], {
        currentVersionId: SAMPLE_CURRENT_VERSION,
      })
    ).toBe('signed');
  });

  it('does not attribute history-pinned signed provenance to a different Current row', () => {
    expect(
      resolveHistoryVersionTteStatus(composition, SAMPLE_CURRENT_VERSION, [signedProvenance], {
        currentVersionId: SAMPLE_CURRENT_VERSION,
      })
    ).toBeNull();
  });

  it('returns null for empty provenance list or invalid inputs', () => {
    expect(resolveHistoryVersionTteStatus(composition, SAMPLE_SIGNED_VERSION, [])).toBeNull();
    expect(
      resolveHistoryVersionTteStatus(null, SAMPLE_SIGNED_VERSION, [signedProvenance])
    ).toBeNull();
    expect(resolveHistoryVersionTteStatus(composition, '', [signedProvenance])).toBeNull();
  });
});

describe('resolveTteProvenanceVerdict', () => {
  const composition = {
    resourceType: 'Composition',
    id: SAMPLE_COMP_ID,
    meta: { versionId: SAMPLE_CURRENT_VERSION },
  };

  const signedProvenance = {
    id: '155d6164',
    target: [
      {
        reference: `Composition/${SAMPLE_COMP_ID}/_history/${SAMPLE_SIGNED_VERSION}`,
      },
    ],
    entity: [
      {
        role: 'source',
        what: { reference: `Composition/${SAMPLE_COMP_ID}` },
      },
    ],
    signature: [{ data: 'signed-jws' }],
  };

  const unsignedProvenance = {
    id: '4ad6e0ce',
    target: [{ reference: `Composition/${SAMPLE_COMP_ID}` }],
    signature: [],
  };

  it('returns signed + contentChanged for sample stale signature', () => {
    expect(resolveTteProvenanceVerdict(composition, [signedProvenance])).toEqual({
      kind: 'signed',
      contentChanged: true,
    });
  });

  it('returns signed only when versions match', () => {
    const matching = {
      ...composition,
      meta: { versionId: SAMPLE_SIGNED_VERSION },
    };
    expect(resolveTteProvenanceVerdict(matching, [signedProvenance])).toEqual({
      kind: 'signed',
      contentChanged: false,
    });
  });

  it('returns none when no provenance', () => {
    expect(resolveTteProvenanceVerdict(composition, [])).toEqual({ kind: 'none' });
  });

  it('returns unsigned for provenance without signature', () => {
    expect(resolveTteProvenanceVerdict(composition, [unsignedProvenance])).toEqual({
      kind: 'unsigned',
    });
  });

  it('treats missing history segment as not content-changed', () => {
    const legacySigned = {
      id: 'legacy',
      target: [{ reference: `Composition/${SAMPLE_COMP_ID}` }],
      signature: [{ data: 'signed' }],
    };
    expect(resolveTteProvenanceVerdict(composition, [legacySigned])).toEqual({
      kind: 'signed',
      contentChanged: false,
    });
  });

  it('prefers API currentVersionId over resource meta', () => {
    expect(
      resolveTteProvenanceVerdict(composition, [signedProvenance], {
        currentVersionId: SAMPLE_SIGNED_VERSION,
      })
    ).toEqual({
      kind: 'signed',
      contentChanged: false,
    });
  });

  it('picks unsigned provenance when stale signed also exists', () => {
    expect(
      resolveTteProvenanceVerdict(composition, [unsignedProvenance, signedProvenance])
    ).toEqual({
      kind: 'unsigned',
    });
  });
});

describe('pickSigningProvenanceMatch', () => {
  it('prefers newest unsigned over signed provenance', () => {
    const match = pickSigningProvenanceMatch([
      {
        id: 'signed',
        recorded: '2024-01-02T00:00:00Z',
        signature: [{ data: 'signed-jws' }],
      },
      {
        id: 'unsigned-newer',
        recorded: '2024-01-03T00:00:00Z',
        signature: [{ data: '' }],
      },
      {
        id: 'unsigned-older',
        recorded: '2024-01-01T00:00:00Z',
        signature: [],
      },
    ]);

    expect(match?.id).toBe('unsigned-newer');
  });

  it('falls back to best signed when all are signed', () => {
    const match = pickSigningProvenanceMatch([
      { id: 'older', recorded: '2024-01-01T00:00:00Z', signature: [{ data: 'a' }] },
      { id: 'newer', recorded: '2024-01-02T00:00:00Z', signature: [{ data: 'b' }] },
    ]);

    expect(match?.id).toBe('newer');
  });
});

describe('findProvenanceForResource', () => {
  const target = { resourceType: 'ServiceRequest', id: 'spri-1' };

  it('matches exact target reference first', () => {
    const entries = [
      {
        resource: {
          resourceType: 'Provenance',
          id: 'exact',
          target: [{ reference: 'ServiceRequest/spri-1' }],
        },
      },
      {
        resource: {
          resourceType: 'Provenance',
          id: 'fuzzy',
          target: [{ reference: 'Composition/spri-1' }],
        },
      },
    ];

    const matches = findProvenanceForResource(target, entries);
    expect(matches[0].id).toBe('exact');
  });

  it('matches provenance linked via entity.what', () => {
    const composition = { resourceType: 'Composition', id: SAMPLE_COMP_ID };
    const entries = [
      {
        resource: {
          resourceType: 'Provenance',
          id: 'entity-only',
          target: [
            {
              reference: `Encounter/other/_history/v1`,
            },
          ],
          entity: [
            {
              role: 'source',
              what: { reference: `Composition/${SAMPLE_COMP_ID}` },
            },
          ],
          signature: [{ data: 'signed' }],
        },
      },
    ];

    const matches = findProvenanceForResource(composition, entries);
    expect(matches[0].id).toBe('entity-only');
  });
});

describe('getProvenanceSignerDisplay', () => {
  it('falls back to ServiceRequest requester', () => {
    const target = {
      resourceType: 'ServiceRequest',
      id: 'spri-1',
      requester: { reference: 'Practitioner/p1', display: 'Dr. Requester' },
    };

    expect(getProvenanceSignerDisplay(null, target, [])).toBe('Dr. Requester');
  });
});

describe('getResourceAuthorOrRequesterDisplay', () => {
  it('resolves Composition author', () => {
    const target = {
      resourceType: 'Composition',
      id: 'comp-1',
      author: [{ reference: 'Practitioner/p1', display: 'Dr. Author' }],
    };

    expect(getResourceAuthorOrRequesterDisplay(target, [])).toBe('Dr. Author');
  });

  it('resolves ServiceRequest requester', () => {
    const target = {
      resourceType: 'ServiceRequest',
      id: 'spri-1',
      requester: { reference: 'Practitioner/p1', display: 'Dr. Requester' },
    };

    expect(getResourceAuthorOrRequesterDisplay(target, [])).toBe('Dr. Requester');
  });

  it('prefers author over requester', () => {
    const target = {
      resourceType: 'Composition',
      id: 'comp-1',
      author: [{ display: 'Dr. Author' }],
      requester: { display: 'Dr. Requester' },
    };

    expect(getResourceAuthorOrRequesterDisplay(target, [])).toBe('Dr. Author');
  });

  it('resolves DiagnosticReport performer by skipping non-practitioner references', () => {
    const target = {
      resourceType: 'DiagnosticReport',
      id: 'diag-1',
      performer: [
        { reference: 'Organization/123' },
        { reference: 'Practitioner/p1', display: 'Dr. Performer' },
      ],
    };

    expect(getResourceAuthorOrRequesterDisplay(target, [])).toBe('Dr. Performer');
  });

  it('resolves DiagnosticReport resultsInterpreter', () => {
    const target = {
      resourceType: 'DiagnosticReport',
      id: 'diag-2',
      resultsInterpreter: [{ reference: 'Practitioner/p2', display: 'Dr. Interpreter' }],
    };

    expect(getResourceAuthorOrRequesterDisplay(target, [])).toBe('Dr. Interpreter');
  });
});

describe('extractSigningLocationFromProvenance', () => {
  it('extracts coordinates from contained Location referenced by provenance.location', () => {
    const provenance = {
      location: {
        display: 'Mobile Signing Location',
        reference: '#gps',
      },
      contained: [
        {
          id: 'gps',
          name: 'Mobile Signing Location',
          position: {
            latitude: -6.2,
            longitude: 106.8,
          },
          resourceType: 'Location',
          status: 'active',
        },
      ],
    };

    expect(extractSigningLocationFromProvenance(provenance)).toEqual({
      display: 'Mobile Signing Location',
      latitude: -6.2,
      longitude: 106.8,
    });
  });

  it('returns null when location reference or coordinates are missing', () => {
    expect(extractSigningLocationFromProvenance(null)).toBeNull();
    expect(
      extractSigningLocationFromProvenance({ location: { reference: 'Location/1' } })
    ).toBeNull();
    expect(
      extractSigningLocationFromProvenance({
        location: { reference: '#gps' },
        contained: [{ id: 'gps', resourceType: 'Location' }],
      })
    ).toBeNull();
  });
});

describe('buildMapEmbedUrl', () => {
  it('builds an OpenStreetMap embed URL with marker coordinates', () => {
    const url = buildMapEmbedUrl(-6.2, 106.8);

    expect(url).toContain('https://www.openstreetmap.org/export/embed.html');
    expect(url).toContain('marker=-6.2%2C106.8');
  });
});

describe('decodeSignatureDataToJwt', () => {
  it('decodes base64-encoded signature data into a JWT string', () => {
    const jwt = decodeSignatureDataToJwt(SAMPLE_SIGNATURE_DATA);

    expect(jwt).not.toBeNull();
    expect(jwt?.split('.')).toHaveLength(3);
    expect(jwt).toContain('eyJ');
  });

  it('returns null for empty or invalid input', () => {
    expect(decodeSignatureDataToJwt('')).toBeNull();
    expect(decodeSignatureDataToJwt('   ')).toBeNull();
    expect(decodeSignatureDataToJwt('not-valid-base64!!!')).toBeNull();
    expect(decodeSignatureDataToJwt(btoa('not-a-jwt'))).toBeNull();
  });
});

describe('extractKidFromSignatureData', () => {
  it('extracts kid from base64-encoded JWT signature data', () => {
    expect(extractKidFromSignatureData(SAMPLE_SIGNATURE_DATA)).toBe(
      '0123456789ABCDEF0123456789ABCDEF'
    );
  });

  it('returns null for empty or invalid input', () => {
    expect(extractKidFromSignatureData('')).toBeNull();
    expect(extractKidFromSignatureData('   ')).toBeNull();
    expect(extractKidFromSignatureData('not-valid-base64!!!')).toBeNull();
    expect(extractKidFromSignatureData(btoa('not-a-jwt'))).toBeNull();
  });
});

describe('validateProvenanceSignature', () => {
  const targetResource = {
    resourceType: 'Composition',
    id: '00000000-0000-4000-8000-000000000009',
  };

  it('includes kid when provenance has valid signature data', () => {
    const provenance = {
      target: [{ reference: 'Composition/00000000-0000-4000-8000-000000000009' }],
      signature: [
        {
          data: SAMPLE_SIGNATURE_DATA,
          who: { display: 'Voigt Blog', reference: 'Practitioner/P1827373' },
          when: '2026-07-01T02:12:55.840820Z',
          type: [{ code: '1.2.840.10065.1.12.1.1', display: "Author's Signature" }],
        },
      ],
    };

    const result = validateProvenanceSignature(provenance, targetResource);

    expect(result.kid).toBe('0123456789ABCDEF0123456789ABCDEF');
    expect(result.isValid).toBe(true);
  });

  it('returns null kid when signature data is missing', () => {
    const provenance = {
      target: [{ reference: 'Composition/00000000-0000-4000-8000-000000000009' }],
      signature: [{ who: { display: 'Voigt Blog' } }],
    };

    const result = validateProvenanceSignature(provenance, targetResource);

    expect(result.kid).toBeNull();
  });
});
