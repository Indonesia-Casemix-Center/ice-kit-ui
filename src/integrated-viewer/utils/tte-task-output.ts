export const TTE_TASK_OUTPUT_SIGNED = 'signed';
export const TTE_TASK_OUTPUT_REJECTED = 'rejected';

export const TTE_TASK_STATUS_COMPLETED = 'completed';
export const TTE_TASK_STATUS_REJECTED = 'rejected';

export type TteTaskOutputParseResult = {
  status: string | null;
  signedProvenanceIds: string[];
  rejectedProvenanceIds: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractProvenanceId(reference: unknown): string | null {
  if (typeof reference !== 'string' || reference.length === 0) {
    return null;
  }

  const prefix = 'Provenance/';
  if (reference.startsWith(prefix)) {
    const id = reference.slice(prefix.length);
    return id.length > 0 ? id : null;
  }

  // Bare id fallback
  if (!reference.includes('/')) {
    return reference;
  }

  return null;
}

function extractOutputTypeCode(output: Record<string, unknown>): string | null {
  const type = output.type;
  if (!isRecord(type)) {
    return null;
  }

  const coding = type.coding;
  if (!Array.isArray(coding) || coding.length === 0) {
    return null;
  }

  const first = coding[0];
  if (!isRecord(first)) {
    return null;
  }

  return typeof first.code === 'string' ? first.code : null;
}

function extractOutputReference(output: Record<string, unknown>): string | null {
  const valueReference = output.valueReference;
  if (!isRecord(valueReference)) {
    return null;
  }

  return extractProvenanceId(valueReference.reference);
}

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids)];
}

/** Parse FHIR Task status + output[] for TTE signed/rejected provenance outcomes. */
export function parseTteTaskOutput(task: unknown): TteTaskOutputParseResult {
  if (!isRecord(task)) {
    return { status: null, signedProvenanceIds: [], rejectedProvenanceIds: [] };
  }

  const status = typeof task.status === 'string' ? task.status : null;
  const output = Array.isArray(task.output) ? task.output : [];

  const signed: string[] = [];
  const rejected: string[] = [];

  for (const entry of output) {
    if (!isRecord(entry)) {
      continue;
    }

    const code = extractOutputTypeCode(entry);
    const provenanceId = extractOutputReference(entry);
    if (!code || !provenanceId) {
      continue;
    }

    if (code === TTE_TASK_OUTPUT_SIGNED) {
      signed.push(provenanceId);
    } else if (code === TTE_TASK_OUTPUT_REJECTED) {
      rejected.push(provenanceId);
    }
  }

  return {
    status,
    signedProvenanceIds: uniqueIds(signed),
    rejectedProvenanceIds: uniqueIds(rejected),
  };
}

export function isTerminalTteTaskStatus(status: string | null): boolean {
  return status === TTE_TASK_STATUS_COMPLETED || status === TTE_TASK_STATUS_REJECTED;
}
