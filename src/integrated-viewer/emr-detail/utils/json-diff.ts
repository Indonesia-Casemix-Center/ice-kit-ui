export type JsonDiffKind = 'added' | 'removed' | 'changed';

export type JsonDiffChange = {
  kind: JsonDiffKind;
  path: string;
  before?: unknown;
  after?: unknown;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function valuesEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) {
    return true;
  }
  if (typeof a !== typeof b) {
    return false;
  }
  if (a === null || b === null) {
    return a === b;
  }
  if (typeof a !== 'object') {
    return a === b;
  }
  // Deep equality for nested structures handled by walk; leaf compare uses JSON.
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

function joinPath(parent: string, key: string | number): string {
  if (parent === '') {
    return String(key);
  }
  return `${parent}.${key}`;
}

function walk(a: unknown, b: unknown, path: string, out: JsonDiffChange[]): void {
  if (valuesEqual(a, b)) {
    return;
  }

  const aIsArr = Array.isArray(a);
  const bIsArr = Array.isArray(b);
  const aIsObj = isPlainObject(a);
  const bIsObj = isPlainObject(b);

  if (aIsArr && bIsArr) {
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i += 1) {
      const childPath = joinPath(path, i);
      if (i >= a.length) {
        out.push({ kind: 'added', path: childPath, after: b[i] });
      } else if (i >= b.length) {
        out.push({ kind: 'removed', path: childPath, before: a[i] });
      } else {
        walk(a[i], b[i], childPath, out);
      }
    }
    return;
  }

  if (aIsObj && bIsObj) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of [...keys].sort()) {
      const childPath = joinPath(path, key);
      const hasA = Object.prototype.hasOwnProperty.call(a, key);
      const hasB = Object.prototype.hasOwnProperty.call(b, key);
      if (!hasA) {
        out.push({ kind: 'added', path: childPath, after: b[key] });
      } else if (!hasB) {
        out.push({ kind: 'removed', path: childPath, before: a[key] });
      } else {
        walk(a[key], b[key], childPath, out);
      }
    }
    return;
  }

  // Type mismatch or primitive leaf change at this path.
  if (a === undefined && b !== undefined) {
    out.push({ kind: 'added', path: path || '(root)', after: b });
    return;
  }
  if (b === undefined && a !== undefined) {
    out.push({ kind: 'removed', path: path || '(root)', before: a });
    return;
  }

  out.push({
    kind: 'changed',
    path: path || '(root)',
    before: a,
    after: b,
  });
}

/**
 * Path-level JSON diff between two values (A = before / left, B = after / right).
 * Array indices are stable path segments (`foo.0.bar`).
 */
export function diffJson(a: unknown, b: unknown): JsonDiffChange[] {
  const out: JsonDiffChange[] = [];
  walk(a, b, '', out);
  return out;
}

export function formatDiffValue(value: unknown): string {
  if (value === undefined) {
    return '—';
  }
  if (typeof value === 'string') {
    return value;
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
