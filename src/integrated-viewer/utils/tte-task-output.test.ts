import { it, expect, describe } from 'vitest';

import {
  parseTteTaskOutput,
  isTerminalTteTaskStatus,
  TTE_TASK_STATUS_REJECTED,
  TTE_TASK_STATUS_COMPLETED,
} from './tte-task-output';

const mixedTask = {
  resourceType: 'Task',
  status: 'completed',
  output: [
    {
      type: {
        coding: [{ code: 'signed', display: 'Signed successfully' }],
      },
      valueReference: { reference: 'Provenance/00000000-0000-4000-8000-000000000004' },
    },
    {
      type: {
        coding: [{ code: 'signed', display: 'Signed successfully' }],
      },
      valueReference: { reference: 'Provenance/00000000-0000-4000-8000-000000000005' },
    },
    {
      type: {
        coding: [{ code: 'rejected', display: 'Signing rejected' }],
      },
      valueReference: { reference: 'Provenance/97eb57c2-a88d-s2w1-ac5b-cdc281e2b89c' },
    },
  ],
};

describe('parseTteTaskOutput', () => {
  it('parses mixed signed and rejected outputs with completed status', () => {
    const result = parseTteTaskOutput(mixedTask);

    expect(result.status).toBe(TTE_TASK_STATUS_COMPLETED);
    expect(result.signedProvenanceIds).toEqual([
      '00000000-0000-4000-8000-000000000004',
      '00000000-0000-4000-8000-000000000005',
    ]);
    expect(result.rejectedProvenanceIds).toEqual(['97eb57c2-a88d-s2w1-ac5b-cdc281e2b89c']);
  });

  it('parses all-signed outputs', () => {
    const result = parseTteTaskOutput({
      status: 'completed',
      output: [
        {
          type: { coding: [{ code: 'signed' }] },
          valueReference: { reference: 'Provenance/prov-1' },
        },
        {
          type: { coding: [{ code: 'signed' }] },
          valueReference: { reference: 'Provenance/prov-2' },
        },
      ],
    });

    expect(result.status).toBe(TTE_TASK_STATUS_COMPLETED);
    expect(result.signedProvenanceIds).toEqual(['prov-1', 'prov-2']);
    expect(result.rejectedProvenanceIds).toEqual([]);
  });

  it('parses all-rejected outputs with rejected status', () => {
    const result = parseTteTaskOutput({
      status: 'rejected',
      output: [
        {
          type: { coding: [{ code: 'rejected' }] },
          valueReference: { reference: 'Provenance/prov-a' },
        },
        {
          type: { coding: [{ code: 'rejected' }] },
          valueReference: { reference: 'Provenance/prov-b' },
        },
      ],
    });

    expect(result.status).toBe(TTE_TASK_STATUS_REJECTED);
    expect(result.signedProvenanceIds).toEqual([]);
    expect(result.rejectedProvenanceIds).toEqual(['prov-a', 'prov-b']);
  });

  it('dedupes provenance ids and ignores unknown output codes', () => {
    const result = parseTteTaskOutput({
      status: 'completed',
      output: [
        {
          type: { coding: [{ code: 'signed' }] },
          valueReference: { reference: 'Provenance/prov-1' },
        },
        {
          type: { coding: [{ code: 'signed' }] },
          valueReference: { reference: 'Provenance/prov-1' },
        },
        {
          type: { coding: [{ code: 'other' }] },
          valueReference: { reference: 'Provenance/prov-x' },
        },
        {
          type: { coding: [{ code: 'rejected' }] },
          valueReference: { reference: 'Composition/not-provenance' },
        },
      ],
    });

    expect(result.signedProvenanceIds).toEqual(['prov-1']);
    expect(result.rejectedProvenanceIds).toEqual([]);
  });

  it('returns empty result for invalid task shapes', () => {
    expect(parseTteTaskOutput(null)).toEqual({
      status: null,
      signedProvenanceIds: [],
      rejectedProvenanceIds: [],
    });
    expect(parseTteTaskOutput({})).toEqual({
      status: null,
      signedProvenanceIds: [],
      rejectedProvenanceIds: [],
    });
    expect(parseTteTaskOutput({ status: 'requested' })).toEqual({
      status: 'requested',
      signedProvenanceIds: [],
      rejectedProvenanceIds: [],
    });
  });
});

describe('isTerminalTteTaskStatus', () => {
  it('returns true for completed and rejected', () => {
    expect(isTerminalTteTaskStatus('completed')).toBe(true);
    expect(isTerminalTteTaskStatus('rejected')).toBe(true);
  });

  it('returns false for in-flight or missing statuses', () => {
    expect(isTerminalTteTaskStatus('requested')).toBe(false);
    expect(isTerminalTteTaskStatus('in-progress')).toBe(false);
    expect(isTerminalTteTaskStatus(null)).toBe(false);
  });
});
