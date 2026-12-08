import { it, expect, describe } from 'vitest';

import { diffJson } from './json-diff';

describe('diffJson', () => {
  it('returns empty array for identical values', () => {
    expect(diffJson({ a: 1 }, { a: 1 })).toEqual([]);
    expect(diffJson([1, 2], [1, 2])).toEqual([]);
    expect(diffJson('x', 'x')).toEqual([]);
  });

  it('detects added, removed, and changed leaves', () => {
    const a = { name: 'old', keep: true, gone: 1 };
    const b = { name: 'new', keep: true, extra: 2 };

    expect(diffJson(a, b)).toEqual([
      { kind: 'added', path: 'extra', after: 2 },
      { kind: 'removed', path: 'gone', before: 1 },
      { kind: 'changed', path: 'name', before: 'old', after: 'new' },
    ]);
  });

  it('uses stable array index paths', () => {
    const a = { section: [{ title: 'A' }, { title: 'B' }] };
    const b = { section: [{ title: 'A' }, { title: 'B2' }, { title: 'C' }] };

    expect(diffJson(a, b)).toEqual([
      { kind: 'changed', path: 'section.1.title', before: 'B', after: 'B2' },
      { kind: 'added', path: 'section.2', after: { title: 'C' } },
    ]);
  });

  it('reports removed trailing array items', () => {
    expect(diffJson([1, 2, 3], [1])).toEqual([
      { kind: 'removed', path: '1', before: 2 },
      { kind: 'removed', path: '2', before: 3 },
    ]);
  });

  it('treats type mismatch at a path as changed', () => {
    expect(diffJson({ x: [1] }, { x: { a: 1 } })).toEqual([
      { kind: 'changed', path: 'x', before: [1], after: { a: 1 } },
    ]);
  });

  it('diffs Composition-like meta between two versions', () => {
    const older = {
      resourceType: 'Composition',
      id: '00000000-0000-4000-8000-000000000008',
      meta: {
        versionId: 'MTc2NTUyOTE5ODQ0NjY3NjAwMA',
        lastUpdated: '2025-12-12T08:46:38.446676+00:00',
      },
      status: 'final',
      title: 'Resume',
    };
    const newer = {
      ...older,
      meta: {
        versionId: 'MTc4NDU5MTA1NjI3MTI5MDAwMA',
        lastUpdated: '2026-07-20T23:44:16.271290+00:00',
      },
      title: 'Resume Medis IGD',
    };

    const changes = diffJson(older, newer);
    expect(changes).toEqual(
      expect.arrayContaining([
        {
          kind: 'changed',
          path: 'meta.versionId',
          before: 'MTc2NTUyOTE5ODQ0NjY3NjAwMA',
          after: 'MTc4NDU5MTA1NjI3MTI5MDAwMA',
        },
        {
          kind: 'changed',
          path: 'meta.lastUpdated',
          before: '2025-12-12T08:46:38.446676+00:00',
          after: '2026-07-20T23:44:16.271290+00:00',
        },
        {
          kind: 'changed',
          path: 'title',
          before: 'Resume',
          after: 'Resume Medis IGD',
        },
      ])
    );
    expect(changes).toHaveLength(3);
  });
});
